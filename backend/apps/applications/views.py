
from django.core.files.base import ContentFile
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
import os

from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from apps.companies.models import CompanyMembership
from apps.jobs.models import Job

from .models import ApplicationHistory, JobApplication
from .serializers import (
    ApplicationHistorySerializer,
    JobApplicationSerializer,
)


RECRUITER_ROLES = [
    CompanyMembership.Role.OWNER,
    CompanyMembership.Role.HR_MANAGER,
    CompanyMembership.Role.RECRUITER,
]


class MyApplicationListCreateView(generics.ListCreateAPIView):
    """
    Allows job seekers to view their applications
    and submit applications for published jobs.
    """

    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobApplication.objects.filter(
            applicant=self.request.user,
        ).select_related(
            "job",
            "job__company",
            "resume",
        )

    @transaction.atomic
    def perform_create(self, serializer):
        job_data = serializer.validated_data.get("job")
        resume = serializer.validated_data.get("resume")

        if not job_data:
            raise ValidationError({
                "job": "A job posting is required."
            })

        if not resume:
            raise ValidationError({
                "resume": "Please select a resume before applying."
            })

        if resume.user_id != self.request.user.id:
            raise ValidationError({
                "resume": "You can only submit your own resume."
            })

        if not resume.file:
            raise ValidationError({
                "resume": "The selected resume has no available file."
            })

        # Lock the job row so simultaneous applications
        # for the same job are processed sequentially.
        job = get_object_or_404(
            Job.objects.select_for_update().select_related("company"),
            pk=job_data.pk,
        )

        if job.status != Job.Status.PUBLISHED:
            raise ValidationError({
                "job": "You can only apply for published jobs."
            })

        if job.company.verification_status != "VERIFIED":
            raise ValidationError({
                "job": "This company's verification is not complete."
            })

        if (
            job.application_deadline
            and job.application_deadline < timezone.now()
        ):
            raise ValidationError({
                "job": "The application deadline has passed."
            })

        if JobApplication.objects.filter(
            job=job,
            applicant=self.request.user,
        ).exists():
            raise ValidationError(
                "You have already applied for this job."
            )

        try:
            # Use a savepoint so a database uniqueness conflict
            # does not break the surrounding transaction.
            with transaction.atomic():
                application = serializer.save(
                    job=job,
                    applicant=self.request.user,
                    status=JobApplication.Status.SUBMITTED,
                )

        except IntegrityError:
            raise ValidationError(
                "You have already applied for this job."
            )

        snapshot_storage = None
        snapshot_name = None

        try:
            # Read and preserve an independent copy of the resume.
            resume.file.open("rb")

            try:
                resume_content = resume.file.read()
            finally:
                resume.file.close()

            original_filename = (
                resume.original_filename
                or os.path.basename(resume.file.name)
            )

            application.submitted_resume_file.save(
                original_filename,
                ContentFile(resume_content),
                save=False,
            )

            snapshot_storage = (
                application.submitted_resume_file.storage
            )
            snapshot_name = application.submitted_resume_file.name

            application.submitted_resume_filename = original_filename
            application.submitted_resume_type = resume.file_type

            application.save(
                update_fields=[
                    "submitted_resume_file",
                    "submitted_resume_filename",
                    "submitted_resume_type",
                    "updated_at",
                ]
            )

            ApplicationHistory.objects.create(
                application=application,
                previous_status="",
                new_status=JobApplication.Status.SUBMITTED,
                changed_by=self.request.user,
                notes="Application submitted.",
            )

        except Exception:
            # Database rollback does not automatically remove
            # files already written to file storage.
            if snapshot_storage and snapshot_name:
                snapshot_storage.delete(snapshot_name)

            raise


class CompanyApplicationListView(generics.ListAPIView):
    """
    Allows active company owners, HR managers, and recruiters
    to view applications submitted to their company's jobs.
    """

    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        company_id = self.kwargs["company_id"]

        membership = CompanyMembership.objects.filter(
            company_id=company_id,
            user=self.request.user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).first()

        if not membership:
            raise PermissionDenied(
                "You do not have permission to view this company's applications."
            )

        return JobApplication.objects.filter(
            job__company=membership.company,
        ).select_related(
            "applicant",
            "job",
            "job__company",
            "resume",
        )


class ApplicationDetailView(generics.RetrieveAPIView):
    """
    Allows applicants and authorized company recruiters
    to view an application.
    """

    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobApplication.objects.select_related(
            "applicant",
            "job",
            "job__company",
            "resume",
        )

    def get_object(self):
        application = get_object_or_404(
            self.get_queryset(),
            pk=self.kwargs["pk"],
        )

        if application.applicant_id == self.request.user.id:
            return application

        membership = CompanyMembership.objects.filter(
            company=application.job.company,
            user=self.request.user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).exists()

        if membership or self.request.user.is_staff:
            return application

        raise PermissionDenied(
            "You do not have permission to view this application."
        )


class ApplicationStatusUpdateView(generics.GenericAPIView):
    """
    Allows authorized company recruiters to update
    application statuses and records each change.
    """

    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    ALLOWED_TRANSITIONS = {
        JobApplication.Status.SUBMITTED: [
            JobApplication.Status.UNDER_REVIEW,
            JobApplication.Status.SHORTLISTED,
            JobApplication.Status.REJECTED,
        ],
        JobApplication.Status.UNDER_REVIEW: [
            JobApplication.Status.SHORTLISTED,
            JobApplication.Status.REJECTED,
        ],
        JobApplication.Status.SHORTLISTED: [
            JobApplication.Status.INTERVIEW_SCHEDULED,
            JobApplication.Status.OFFERED,
            JobApplication.Status.REJECTED,
        ],
        JobApplication.Status.INTERVIEW_SCHEDULED: [
            JobApplication.Status.INTERVIEW_COMPLETED,
            JobApplication.Status.REJECTED,
        ],
        JobApplication.Status.INTERVIEW_COMPLETED: [
            JobApplication.Status.OFFERED,
            JobApplication.Status.REJECTED,
        ],
        JobApplication.Status.OFFERED: [
            JobApplication.Status.HIRED,
            JobApplication.Status.REJECTED,
        ],
    }

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        application = get_object_or_404(
            JobApplication.objects.select_for_update().select_related(
                "job",
                "job__company",
            ),
            pk=kwargs["pk"],
        )

        membership = CompanyMembership.objects.filter(
            company=application.job.company,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).exists()

        if not membership and not request.user.is_staff:
            raise PermissionDenied(
                "You cannot update this application's status."
            )

        new_status = request.data.get("status")
        notes = request.data.get("notes", "")

        if not isinstance(notes, str):
            raise ValidationError({
                "notes": "Notes must be text."
            })

        valid_statuses = [
            choice[0]
            for choice in JobApplication.Status.choices
        ]

        if new_status not in valid_statuses:
            raise ValidationError({
                "status": "Please provide a valid application status."
            })

        if new_status not in self.ALLOWED_TRANSITIONS.get(
            application.status,
            [],
        ):
            raise ValidationError({
                "status": (
                    f"Changing status from {application.status} "
                    f"to {new_status} is not allowed."
                )
            })

        previous_status = application.status

        application.status = new_status
        application.save(
            update_fields=["status", "updated_at"]
        )

        ApplicationHistory.objects.create(
            application=application,
            previous_status=previous_status,
            new_status=new_status,
            changed_by=request.user,
            notes=notes,
        )

        serializer = JobApplicationSerializer(
            application,
            context={"request": request},
        )

        return Response(serializer.data)


class ApplicationWithdrawView(generics.GenericAPIView):
    """
    Allows applicants to withdraw their own applications.
    """

    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        application = get_object_or_404(
            JobApplication.objects.select_for_update(),
            pk=kwargs["pk"],
            applicant=request.user,
        )

        if application.status not in [
            JobApplication.Status.SUBMITTED,
            JobApplication.Status.UNDER_REVIEW,
        ]:
            raise ValidationError(
                "This application can no longer be withdrawn."
            )

        previous_status = application.status

        application.status = JobApplication.Status.WITHDRAWN
        application.withdrawn_at = timezone.now()

        application.save(
            update_fields=[
                "status",
                "withdrawn_at",
                "updated_at",
            ]
        )

        ApplicationHistory.objects.create(
            application=application,
            previous_status=previous_status,
            new_status=JobApplication.Status.WITHDRAWN,
            changed_by=request.user,
            notes="Application withdrawn by applicant.",
        )

        return Response({
            "message": "Application withdrawn successfully."
        })


class ApplicationHistoryListView(generics.ListAPIView):
    """
    Allows applicants and authorized recruiters
    to view application status history.
    """

    serializer_class = ApplicationHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        application = get_object_or_404(
            JobApplication.objects.select_related(
                "job",
                "job__company",
            ),
            pk=self.kwargs["pk"],
        )

        is_applicant = (
            application.applicant_id == self.request.user.id
        )

        is_recruiter = CompanyMembership.objects.filter(
            company=application.job.company,
            user=self.request.user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).exists()

        if not (
            is_applicant
            or is_recruiter
            or self.request.user.is_staff
        ):
            raise PermissionDenied(
                "You cannot view this application's history."
            )

        return ApplicationHistory.objects.filter(
            application=application,
        ).select_related("changed_by")