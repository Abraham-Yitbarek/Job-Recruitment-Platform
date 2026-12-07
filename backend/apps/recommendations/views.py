
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from apps.companies.models import CompanyMembership
from apps.jobs.models import Job

from .models import CandidateMatch, JobRecommendation
from .serializers import (
    CandidateMatchSerializer,
    JobRecommendationSerializer,
)


RECRUITER_ROLES = [
    CompanyMembership.Role.OWNER,
    CompanyMembership.Role.HR_MANAGER,
    CompanyMembership.Role.RECRUITER,
]


class JobRecommendationListView(generics.ListAPIView):
    """Returns personalized recommendations for the authenticated user."""

    serializer_class = JobRecommendationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobRecommendation.objects.filter(
            user=self.request.user,
            is_dismissed=False,
            job__status=Job.Status.PUBLISHED,
            job__company__verification_status="VERIFIED",
        ).select_related(
            "job",
            "job__company",
            "job__category",
        )


class JobRecommendationDismissView(generics.GenericAPIView):
    """Allows users to dismiss their own job recommendations."""

    serializer_class = JobRecommendationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        recommendation = get_object_or_404(
            JobRecommendation,
            pk=pk,
            user=request.user,
        )

        recommendation.is_dismissed = True
        recommendation.save(
            update_fields=["is_dismissed", "updated_at"]
        )

        return self._response(recommendation)

    def _response(self, recommendation):
        from rest_framework.response import Response

        return Response({
            "message": "Recommendation dismissed successfully.",
            "recommendation": self.get_serializer(recommendation).data,
        })


class CandidateMatchListView(generics.ListAPIView):
    """Returns candidate matches for an authorized company's job."""

    serializer_class = CandidateMatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        job = get_object_or_404(
            Job.objects.select_related("company"),
            pk=self.kwargs["job_id"],
        )

        if not self.request.user.is_staff:
            has_permission = CompanyMembership.objects.filter(
                company=job.company,
                user=self.request.user,
                status=CompanyMembership.Status.ACTIVE,
                role__in=RECRUITER_ROLES,
            ).exists()

            if not has_permission:
                raise PermissionDenied(
                    "You cannot view candidate matches for this job."
                )

        return CandidateMatch.objects.filter(
            job=job,
        ).select_related(
            "candidate",
            "job",
            "job__company",
        )