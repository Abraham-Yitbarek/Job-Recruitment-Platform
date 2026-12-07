
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.applications.models import ApplicationHistory, JobApplication
from apps.companies.models import CompanyMembership

from .models import Interview, InterviewParticipant
from .serializers import (
    InterviewParticipantSerializer,
    InterviewSerializer,
)


RECRUITER_ROLES = [
    CompanyMembership.Role.OWNER,
    CompanyMembership.Role.HR_MANAGER,
    CompanyMembership.Role.RECRUITER,
]


def has_company_permission(user, company):
    """Check whether a user can manage interviews for a company."""

    if user.is_staff:
        return True

    return CompanyMembership.objects.filter(
        company=company,
        user=user,
        status=CompanyMembership.Status.ACTIVE,
        role__in=RECRUITER_ROLES,
    ).exists()


class InterviewListCreateView(generics.ListCreateAPIView):
    """
    Applicants can view their interviews.
    Authorized company recruiters can schedule and manage interviews.
    """

    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = Interview.objects.select_related(
            "application",
            "application__applicant",
            "application__job",
            "application__job__company",
            "scheduled_by",
        ).prefetch_related("participants")

        if user.is_staff:
            return queryset

        company_ids = CompanyMembership.objects.filter(
            user=user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).values_list("company_id", flat=True)

        return queryset.filter(
            application__applicant=user,
        ) | queryset.filter(
            application__job__company_id__in=company_ids,
        )

    @transaction.atomic
    def perform_create(self, serializer):
        application_id = self.request.data.get("application")

        application = get_object_or_404(
            JobApplication.objects.select_for_update().select_related(
                "job",
                "job__company",
            ),
            pk=application_id,
        )

        if not has_company_permission(
            self.request.user,
            application.job.company,
        ):
            raise PermissionDenied(
                "You cannot schedule interviews for this company's applications."
            )

        if application.status not in [
            JobApplication.Status.SHORTLISTED,
            JobApplication.Status.INTERVIEW_SCHEDULED,
        ]:
            raise ValidationError({
                "application": (
                    "The application must be shortlisted before an interview "
                    "can be scheduled."
                )
            })

        interview = serializer.save(
            application=application,
            scheduled_by=self.request.user,
        )

        if application.status != JobApplication.Status.INTERVIEW_SCHEDULED:
            previous_status = application.status

            application.status = JobApplication.Status.INTERVIEW_SCHEDULED
            application.save(
                update_fields=["status", "updated_at"]
            )

            ApplicationHistory.objects.create(
                application=application,
                previous_status=previous_status,
                new_status=application.status,
                changed_by=self.request.user,
                notes="Interview scheduled.",
            )


class InterviewDetailView(generics.RetrieveUpdateAPIView):
    """
    Allows applicants to view their interviews.
    Only authorized company recruiters can update interviews.
    """

    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        queryset = Interview.objects.select_related(
            "application",
            "application__applicant",
            "application__job",
            "application__job__company",
            "scheduled_by",
        ).prefetch_related("participants")

        if user.is_staff:
            return queryset

        company_ids = CompanyMembership.objects.filter(
            user=user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).values_list("company_id", flat=True)

        return queryset.filter(
            application__applicant=user,
        ) | queryset.filter(
            application__job__company_id__in=company_ids,
        )

    def update(self, request, *args, **kwargs):
        interview = self.get_object()

        if not has_company_permission(
            request.user,
            interview.application.job.company,
        ):
            raise PermissionDenied(
                "Only authorized company recruiters can update interviews."
            )

        if interview.status in [
            Interview.Status.COMPLETED,
            Interview.Status.CANCELLED,
            Interview.Status.NO_SHOW,
        ]:
            raise ValidationError(
                "Completed, cancelled, or no-show interviews cannot be edited."
            )

        return super().update(request, *args, **kwargs)


class InterviewCancelView(generics.GenericAPIView):
    """Allows authorized recruiters to cancel an interview."""

    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        interview = get_object_or_404(
            Interview.objects.select_for_update().select_related(
                "application",
                "application__job",
                "application__job__company",
            ),
            pk=kwargs["pk"],
        )

        if not has_company_permission(
            request.user,
            interview.application.job.company,
        ):
            raise PermissionDenied(
                "You cannot cancel this interview."
            )

        if interview.status in [
            Interview.Status.COMPLETED,
            Interview.Status.CANCELLED,
            Interview.Status.NO_SHOW,
        ]:
            raise ValidationError(
                "This interview can no longer be cancelled."
            )

        interview.status = Interview.Status.CANCELLED
        interview.save(update_fields=["status", "updated_at"])

        return self._response(interview)

    def _response(self, interview):
        from rest_framework.response import Response

        serializer = InterviewSerializer(
            interview,
            context={"request": self.request},
        )

        return Response(serializer.data)


class InterviewParticipantListCreateView(generics.ListCreateAPIView):
    """
    Allows authorized company recruiters to view and add
    internal or external interview participants.
    """

    serializer_class = InterviewParticipantSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_interview(self):
        return get_object_or_404(
            Interview.objects.select_related(
                "application",
                "application__job",
                "application__job__company",
            ),
            pk=self.kwargs["interview_id"],
        )

    def get_queryset(self):
        interview = self.get_interview()

        if not has_company_permission(
            self.request.user,
            interview.application.job.company,
        ):
            raise PermissionDenied(
                "You cannot manage participants for this interview."
            )

        return InterviewParticipant.objects.filter(
            interview=interview,
        ).select_related("user")

    def perform_create(self, serializer):
        interview = self.get_interview()

        if not has_company_permission(
            self.request.user,
            interview.application.job.company,
        ):
            raise PermissionDenied(
                "You cannot add participants to this interview."
            )

        user = serializer.validated_data.get("user")

        if user:
            is_company_member = CompanyMembership.objects.filter(
                company=interview.application.job.company,
                user=user,
                status=CompanyMembership.Status.ACTIVE,
            ).exists()

            if not is_company_member:
                raise ValidationError({
                    "user": "Internal participants must be active company members."
                })

        serializer.save(interview=interview)