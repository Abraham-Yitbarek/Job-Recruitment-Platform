
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from apps.applications.models import JobApplication
from apps.companies.models import CompanyMembership

from .models import (
    Job,
    JobCategory,
    JobReviewHistory,
    SavedJob,
)
from .serializers import (
    JobCategorySerializer,
    JobSerializer,
    JobReviewHistorySerializer,
    SavedJobSerializer,
)


def get_visible_jobs_for_user(user):
    """
    Return published jobs from verified companies to the public.

    Authenticated active company members can see all jobs
    belonging to their companies.

    Applicants can view jobs they have already applied for,
    even if those jobs are no longer published.

    Staff can see every job.
    """
    queryset = Job.objects.select_related(
        "company",
        "category",
        "created_by",
        "approved_by",
    ).prefetch_related(
        "job_skills__skill",
    )

    if user.is_authenticated and user.is_staff:
        return queryset

    public_jobs = Q(
        status=Job.Status.PUBLISHED,
        company__verification_status="VERIFIED",
    )

    if not user.is_authenticated:
        return queryset.filter(public_jobs)

    company_ids = CompanyMembership.objects.filter(
        user=user,
        status=CompanyMembership.Status.ACTIVE,
    ).values_list("company_id", flat=True)

    applied_job_ids = JobApplication.objects.filter(
        applicant=user,
    ).values_list("job_id", flat=True)

    return queryset.filter(
        public_jobs
        | Q(company_id__in=company_ids)
        | Q(id__in=applied_job_ids)
    ).distinct()


class IsActiveCompanyMember(permissions.BasePermission):
    """Checks whether the user is an active member of the job's company."""

    def has_object_permission(self, request, view, obj):
        return CompanyMembership.objects.filter(
            company=obj.company,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
        ).exists()


class JobCategoryListView(generics.ListAPIView):
    """Returns active job categories."""

    serializer_class = JobCategorySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return JobCategory.objects.filter(is_active=True)


class JobListCreateView(generics.ListCreateAPIView):
    """
    Lists visible jobs and allows authorized active company
    members to create job postings.
    """

    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return get_visible_jobs_for_user(self.request.user)

    @transaction.atomic
    def perform_create(self, serializer):
        company_id = self.request.data.get("company")

        if not company_id:
            raise ValidationError({
                "company": "A company is required."
            })

        membership = CompanyMembership.objects.filter(
            company_id=company_id,
            user=self.request.user,
            status=CompanyMembership.Status.ACTIVE,
        ).select_related("company").first()

        if not membership:
            raise PermissionDenied(
                "You must be an active member of this company."
            )

        if membership.role not in [
            CompanyMembership.Role.OWNER,
            CompanyMembership.Role.HR_MANAGER,
            CompanyMembership.Role.RECRUITER,
        ]:
            raise PermissionDenied(
                "You do not have permission to create job postings."
            )

        if membership.company.verification_status != "VERIFIED":
            raise ValidationError({
                "company": "The company must be verified before posting jobs."
            })

        serializer.save(
            company=membership.company,
            created_by=self.request.user,
        )


class JobDetailView(generics.RetrieveUpdateAPIView):
    """
    Retrieves and updates a visible job posting.

    Editing an approved or published job automatically sends it
    back to the administrator approval queue.
    """

    serializer_class = JobSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
    ]

    def get_queryset(self):
        return get_visible_jobs_for_user(self.request.user)

    @transaction.atomic
    def update(self, request, *args, **kwargs):
        visible_job = self.get_object()

        # Lock the job while its details and approval status are updated.
        job = get_object_or_404(
            Job.objects.select_for_update().select_related("company"),
            pk=visible_job.pk,
        )

        membership = CompanyMembership.objects.filter(
            company=job.company,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
        ).first()

        if not membership:
            raise PermissionDenied(
                "You are not an active member of this company."
            )

        if membership.role not in [
            CompanyMembership.Role.OWNER,
            CompanyMembership.Role.HR_MANAGER,
            CompanyMembership.Role.RECRUITER,
        ]:
            raise PermissionDenied(
                "You do not have permission to update this job."
            )

        editable_statuses = [
            Job.Status.DRAFT,
            Job.Status.REJECTED,
            Job.Status.APPROVED,
            Job.Status.PUBLISHED,
        ]

        if job.status not in editable_statuses:
            raise ValidationError({
                "status": (
                    "This job cannot be edited while it is pending approval, "
                    "closed, or expired."
                )
            })

        previous_status = job.status

        partial = kwargs.pop("partial", False)

        serializer = self.get_serializer(
            job,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)

        updated_job = serializer.save()

        # Employers cannot directly change a job's approval status.
        if previous_status in [
            Job.Status.APPROVED,
            Job.Status.PUBLISHED,
        ]:
            updated_job.status = Job.Status.PENDING_APPROVAL
            updated_job.rejection_reason = ""
            updated_job.approved_by = None
            updated_job.approved_at = None

            updated_job.save(update_fields=[
                "status",
                "rejection_reason",
                "approved_by",
                "approved_at",
                "updated_at",
            ])

            JobReviewHistory.objects.create(
                job=updated_job,
                previous_status=previous_status,
                new_status=Job.Status.PENDING_APPROVAL,
                reviewed_by=request.user,
                notes=(
                    "Employer edited the job details. "
                    "The updated job was resubmitted for administrator approval."
                ),
            )

        else:
            # Preserve the existing status for draft and rejected jobs.
            if updated_job.status != previous_status:
                updated_job.status = previous_status
                updated_job.save(update_fields=[
                    "status",
                    "updated_at",
                ])

        return Response(
            JobSerializer(
                updated_job,
                context={"request": request},
            ).data,
            status=status.HTTP_200_OK,
        )


class EmployerJobSubmitView(generics.GenericAPIView):
    """
    Allows authorized company members to submit a draft or rejected
    job posting for administrator approval.
    """

    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        job = get_object_or_404(
            Job.objects.select_for_update().select_related("company"),
            pk=kwargs["pk"],
        )

        membership = CompanyMembership.objects.filter(
            company=job.company,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
        ).first()

        if not membership:
            raise PermissionDenied(
                "You must be an active member of this company to submit this job."
            )

        if membership.role not in [
            CompanyMembership.Role.OWNER,
            CompanyMembership.Role.HR_MANAGER,
            CompanyMembership.Role.RECRUITER,
        ]:
            raise PermissionDenied(
                "You do not have permission to submit job postings."
            )

        if job.status not in [
            Job.Status.DRAFT,
            Job.Status.REJECTED,
        ]:
            raise ValidationError({
                "status": "Only draft or rejected jobs can be submitted for approval."
            })

        if job.company.verification_status != "VERIFIED":
            raise ValidationError({
                "company": "Your company must be verified before submitting jobs."
            })

        previous_status = job.status

        job.status = Job.Status.PENDING_APPROVAL
        job.rejection_reason = ""
        job.approved_by = None
        job.approved_at = None

        job.save(update_fields=[
            "status",
            "rejection_reason",
            "approved_by",
            "approved_at",
            "updated_at",
        ])

        JobReviewHistory.objects.create(
            job=job,
            previous_status=previous_status,
            new_status=Job.Status.PENDING_APPROVAL,
            reviewed_by=request.user,
            notes="Job submitted for administrator approval.",
        )

        return Response(
            JobSerializer(
                job,
                context={"request": request},
            ).data,
            status=status.HTTP_200_OK,
        )


class SavedJobListCreateView(generics.ListCreateAPIView):
    """Lists and saves jobs for the authenticated user."""

    serializer_class = SavedJobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SavedJob.objects.filter(
            user=self.request.user,
        ).select_related(
            "job",
            "job__company",
        )

    def perform_create(self, serializer):
        job_id = self.request.data.get("job")

        job = get_object_or_404(
            Job,
            id=job_id,
            status=Job.Status.PUBLISHED,
            company__verification_status="VERIFIED",
        )

        if SavedJob.objects.filter(
            user=self.request.user,
            job=job,
        ).exists():
            raise ValidationError(
                "You have already saved this job."
            )

        serializer.save(
            user=self.request.user,
            job=job,
        )


class SavedJobDetailView(generics.DestroyAPIView):
    """Removes a saved job belonging to the authenticated user."""

    serializer_class = SavedJobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SavedJob.objects.filter(
            user=self.request.user,
        )


# ============================================================
# ADMIN JOB MANAGEMENT
# ============================================================

class AdminJobListView(generics.ListAPIView):
    """Allows administrators to view and filter all job postings."""

    serializer_class = JobSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        queryset = Job.objects.select_related(
            "company",
            "category",
            "created_by",
            "approved_by",
        ).prefetch_related(
            "job_skills__skill",
        )

        job_status = self.request.query_params.get("status")
        search = self.request.query_params.get("search")

        if job_status:
            queryset = queryset.filter(status=job_status.upper())

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(company__name__icontains=search)
                | Q(city__icontains=search)
                | Q(country__icontains=search)
            )

        return queryset


class AdminJobReviewView(generics.GenericAPIView):
    """Allows administrators to approve or reject pending jobs."""

    serializer_class = JobSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return Job.objects.select_related(
            "company",
            "category",
            "created_by",
            "approved_by",
        ).prefetch_related(
            "job_skills__skill",
        )

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        job = get_object_or_404(
            Job.objects.select_for_update().select_related("company"),
            pk=kwargs["pk"],
        )

        decision = request.data.get("decision", "").upper()
        notes = request.data.get("notes", "").strip()

        if job.status != Job.Status.PENDING_APPROVAL:
            raise ValidationError({
                "status": "Only jobs awaiting approval can be reviewed."
            })

        if decision == "APPROVE":
            if job.company.verification_status != "VERIFIED":
                raise ValidationError({
                    "company": "The company must be verified before approving this job."
                })

            previous_status = job.status

            job.status = Job.Status.APPROVED
            job.approved_by = request.user
            job.approved_at = timezone.now()
            job.rejection_reason = ""

            job.save(update_fields=[
                "status",
                "approved_by",
                "approved_at",
                "rejection_reason",
                "updated_at",
            ])

            JobReviewHistory.objects.create(
                job=job,
                previous_status=previous_status,
                new_status=job.status,
                reviewed_by=request.user,
                notes=notes,
            )

        elif decision == "REJECT":
            rejection_reason = (
                request.data.get("rejection_reason", "").strip()
            )

            if not rejection_reason:
                raise ValidationError({
                    "rejection_reason": "A rejection reason is required."
                })

            previous_status = job.status

            job.status = Job.Status.REJECTED
            job.approved_by = None
            job.approved_at = None
            job.rejection_reason = rejection_reason

            job.save(update_fields=[
                "status",
                "approved_by",
                "approved_at",
                "rejection_reason",
                "updated_at",
            ])

            JobReviewHistory.objects.create(
                job=job,
                previous_status=previous_status,
                new_status=job.status,
                reviewed_by=request.user,
                notes=rejection_reason,
            )

        else:
            raise ValidationError({
                "decision": "Decision must be APPROVE or REJECT."
            })

        return Response(
            JobSerializer(job, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class AdminJobPublishView(generics.GenericAPIView):
    """Publishes an approved job posting."""

    serializer_class = JobSerializer
    permission_classes = [permissions.IsAdminUser]

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        job = get_object_or_404(
            Job.objects.select_for_update().select_related("company"),
            pk=kwargs["pk"],
        )

        if job.status != Job.Status.APPROVED:
            raise ValidationError({
                "status": "Only approved jobs can be published."
            })

        if job.company.verification_status != "VERIFIED":
            raise ValidationError({
                "company": "The company must be verified before publishing."
            })

        previous_status = job.status

        job.status = Job.Status.PUBLISHED
        job.published_at = timezone.now()

        job.save(update_fields=[
            "status",
            "published_at",
            "updated_at",
        ])

        JobReviewHistory.objects.create(
            job=job,
            previous_status=previous_status,
            new_status=job.status,
            reviewed_by=request.user,
            notes=request.data.get("notes", "").strip(),
        )

        return Response(
            JobSerializer(job, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class AdminJobHistoryView(generics.ListAPIView):
    """Returns the review history for a specific job."""

    serializer_class = JobReviewHistorySerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return JobReviewHistory.objects.filter(
            job_id=self.kwargs["pk"],
        ).select_related(
            "reviewed_by",
            "job",
        )