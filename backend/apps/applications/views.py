
import logging
import mimetypes
import os

from django.core.files.base import ContentFile
from django.db import IntegrityError, transaction
from django.db.models import Q
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from apps.companies.models import CompanyMembership
from apps.jobs.models import Job
from apps.notifications.models import Notification
from apps.notifications.services import send_application_confirmation

from .models import (
    ApplicationHistory,
    InternalRecruiterNote,
    JobApplication,
)
from .serializers import (
    ApplicationHistorySerializer,
    InternalRecruiterNoteSerializer,
    JobApplicationSerializer,
)


logger = logging.getLogger(__name__)


RECRUITER_ROLES = [
    CompanyMembership.Role.OWNER,
    CompanyMembership.Role.HR_MANAGER,
    CompanyMembership.Role.RECRUITER,
]


def notify_company_about_application(application):
    """
    Notify all active company owners, HR managers, and recruiters
    when a job seeker submits an application.
    """

    membership_user_ids = CompanyMembership.objects.filter(
        company=application.job.company,
        status=CompanyMembership.Status.ACTIVE,
        role__in=RECRUITER_ROLES,
    ).values_list(
        "user_id",
        flat=True,
    ).distinct()

    notifications = [
        Notification(
            user_id=user_id,
            title="New job application received",
            message=(
                f"{application.applicant.get_full_name() or application.applicant.email} "
                f"has applied for {application.job.title}."
            ),
            notification_type=Notification.NotificationType.APPLICATION,
            related_object_type="JobApplication",
            related_object_id=str(application.id),
            action_url="/employer/applications",
        )
        for user_id in membership_user_ids
        if user_id != application.applicant_id
    ]

    if notifications:
        Notification.objects.bulk_create(notifications)

        logger.info(
            "Created %s employer notification(s) for application %s",
            len(notifications),
            application.id,
        )
    else:
        logger.warning(
            "No active employer memberships found for application %s",
            application.id,
        )


def notify_applicant_about_status(application, new_status):
    """
    Notify the job seeker whenever an employer changes
    their application status.
    """

    status_messages = {
        JobApplication.Status.UNDER_REVIEW: (
            "Your application is now under review."
        ),
        JobApplication.Status.SHORTLISTED: (
            "Congratulations! You have been shortlisted."
        ),
        JobApplication.Status.INTERVIEW_SCHEDULED: (
            "An interview has been scheduled for your application."
        ),
        JobApplication.Status.INTERVIEW_COMPLETED: (
            "Your interview has been marked as completed."
        ),
        JobApplication.Status.OFFERED: (
            "Congratulations! You have received a job offer."
        ),
        JobApplication.Status.HIRED: (
            "Congratulations! You have been selected for this position."
        ),
        JobApplication.Status.REJECTED: (
            "Your application status has been updated. Unfortunately, "
            "you were not selected for this position."
        ),
    }

    message = status_messages.get(new_status)

    if not message:
        return

    job = application.job
    company = job.company

    if new_status == JobApplication.Status.HIRED:
        title = "Congratulations! You've been hired"
    elif new_status == JobApplication.Status.REJECTED:
        title = "Application status updated"
    else:
        title = "Your application status has changed"

    Notification.objects.create(
        user=application.applicant,
        title=title,
        message=f"{company.name}: {message} Position: {job.title}.",
        notification_type=Notification.NotificationType.APPLICATION,
        related_object_type="JobApplication",
        related_object_id=str(application.id),
        action_url="/job-seeker/applications",
    )


def send_application_notifications(application_id):
    """
    Send employer and applicant notifications after the
    application transaction has successfully committed.

    Each operation is isolated so one failure does not
    prevent the other from running.
    """

    try:
        application = JobApplication.objects.select_related(
            "applicant",
            "job",
            "job__company",
        ).get(pk=application_id)
    except JobApplication.DoesNotExist:
        logger.exception(
            "Application %s could not be found for notifications.",
            application_id,
        )
        return

    try:
        notify_company_about_application(application)
    except Exception:
        logger.exception(
            "Failed to notify employer about application %s",
            application_id,
        )

    try:
        send_application_confirmation(application)
    except Exception:
        logger.exception(
            "Failed to send application confirmation for %s",
            application_id,
        )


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

            snapshot_storage = application.submitted_resume_file.storage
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
            if snapshot_storage and snapshot_name:
                snapshot_storage.delete(snapshot_name)

            raise

        transaction.on_commit(
            lambda application_id=application.id:
                send_application_notifications(application_id)
        )


class CompanyApplicationListView(generics.ListAPIView):
    """
    Allows active company owners, HR managers, and recruiters
    to view, search, and filter applications submitted to
    their company's jobs.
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
        ).select_related("company").first()

        if not membership:
            raise PermissionDenied(
                "You do not have permission to view this company's applications."
            )

        queryset = JobApplication.objects.filter(
            job__company=membership.company,
        ).select_related(
            "applicant",
            "job",
            "job__company",
            "resume",
        )

        job_id = self.request.query_params.get("job")

        if job_id:
            if not Job.objects.filter(
                pk=job_id,
                company=membership.company,
            ).exists():
                raise ValidationError({
                    "job": "The selected job does not belong to this company."
                })

            queryset = queryset.filter(job_id=job_id)

        status_filter = self.request.query_params.get("status")

        if status_filter:
            valid_statuses = [
                choice[0]
                for choice in JobApplication.Status.choices
            ]

            if status_filter not in valid_statuses:
                raise ValidationError({
                    "status": "Invalid application status."
                })

            queryset = queryset.filter(status=status_filter)

        search = self.request.query_params.get(
            "search",
            "",
        ).strip()

        if search:
            queryset = queryset.filter(
                Q(applicant__first_name__icontains=search)
                | Q(applicant__last_name__icontains=search)
                | Q(applicant__email__icontains=search)
                | Q(job__title__icontains=search)
            )

        return queryset.distinct()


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

    Notifies the applicant about every relevant status change.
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
                "applicant",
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

        transaction.on_commit(
            lambda application=application, new_status=new_status:
                notify_applicant_about_status(application, new_status)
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


class InternalRecruiterNoteListCreateView(generics.ListCreateAPIView):
    """
    Allows authorized company recruiters to create and view
    private notes for an application.

    Applicants cannot access internal recruiter notes.
    """

    serializer_class = InternalRecruiterNoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_application(self):
        application = get_object_or_404(
            JobApplication.objects.select_related(
                "job",
                "job__company",
            ),
            pk=self.kwargs["pk"],
        )

        membership = CompanyMembership.objects.filter(
            company=application.job.company,
            user=self.request.user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).exists()

        if not membership and not self.request.user.is_staff:
            raise PermissionDenied(
                "You do not have permission to access internal notes."
            )

        return application

    def get_queryset(self):
        application = self.get_application()

        return InternalRecruiterNote.objects.filter(
            application=application,
        ).select_related("author")

    def perform_create(self, serializer):
        application = self.get_application()

        serializer.save(
            application=application,
            author=self.request.user,
        )


class ApplicationResumeDownloadView(generics.GenericAPIView):
    """
    Securely allows the applicant, authorized company recruiters,
    and staff to download the resume snapshot submitted with
    an application.
    """

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        application = get_object_or_404(
            JobApplication.objects.select_related(
                "applicant",
                "job",
                "job__company",
            ),
            pk=kwargs["pk"],
        )

        is_applicant = (
            application.applicant_id == request.user.id
        )

        is_recruiter = CompanyMembership.objects.filter(
            company=application.job.company,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
            role__in=RECRUITER_ROLES,
        ).exists()

        if not (
            is_applicant
            or is_recruiter
            or request.user.is_staff
        ):
            raise PermissionDenied(
                "You do not have permission to download this resume."
            )

        resume_file = application.submitted_resume_file

        if not resume_file:
            raise ValidationError({
                "resume": "No submitted resume is available."
            })

        filename = (
            application.submitted_resume_filename
            or os.path.basename(resume_file.name)
            or "resume"
        )

        filename = os.path.basename(filename)

        content_type, _ = mimetypes.guess_type(filename)

        try:
            resume_file.open("rb")
        except (FileNotFoundError, OSError):
            raise ValidationError({
                "resume": "The submitted resume file is unavailable."
            })

        return FileResponse(
            resume_file,
            as_attachment=True,
            filename=filename,
            content_type=content_type or "application/octet-stream",
        )