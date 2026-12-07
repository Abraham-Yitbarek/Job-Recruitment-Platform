
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.companies.models import CompanyMembership

from .models import (
    Job,
    JobCategory,
    JobSkill,
    SavedJob,
)
from .serializers import (
    JobCategorySerializer,
    JobSerializer,
    SavedJobSerializer,
)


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
    Lists published jobs and allows active company members
    with appropriate roles to create jobs.
    """

    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = Job.objects.select_related(
            "company",
            "category",
            "created_by",
        ).prefetch_related(
            "job_skills__skill",
        )

        if self.request.user.is_authenticated:
            if self.request.user.is_staff:
                return queryset

        return queryset.filter(
            status=Job.Status.PUBLISHED,
            company__verification_status="VERIFIED",
        )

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
        ).first()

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
    """Retrieves and updates a job posting."""

    serializer_class = JobSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
    ]

    def get_queryset(self):
        queryset = Job.objects.select_related(
            "company",
            "category",
            "created_by",
        ).prefetch_related(
            "job_skills__skill",
        )

        if self.request.user.is_authenticated and self.request.user.is_staff:
            return queryset

        if self.request.user.is_authenticated:
            return queryset.filter(
                status=Job.Status.PUBLISHED,
                company__verification_status="VERIFIED",
            )

        return queryset.filter(
            status=Job.Status.PUBLISHED,
            company__verification_status="VERIFIED",
        )

    def update(self, request, *args, **kwargs):
        job = self.get_object()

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

        if job.status in [
            Job.Status.PUBLISHED,
            Job.Status.CLOSED,
            Job.Status.EXPIRED,
        ]:
            raise ValidationError(
                "Published, closed, or expired jobs cannot be edited through this endpoint."
            )

        return super().update(request, *args, **kwargs)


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