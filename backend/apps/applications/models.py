
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q

from apps.common.models import BaseModel


class JobApplication(BaseModel):
    """Represents a job seeker's application for a job."""

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Submitted"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        SHORTLISTED = "SHORTLISTED", "Shortlisted"
        INTERVIEW_SCHEDULED = "INTERVIEW_SCHEDULED", "Interview Scheduled"
        INTERVIEW_COMPLETED = "INTERVIEW_COMPLETED", "Interview Completed"
        OFFERED = "OFFERED", "Offered"
        HIRED = "HIRED", "Hired"
        REJECTED = "REJECTED", "Rejected"
        WITHDRAWN = "WITHDRAWN", "Withdrawn"

    job = models.ForeignKey(
        "jobs.Job",
        on_delete=models.PROTECT,
        related_name="applications",
    )

    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="job_applications",
    )

    resume = models.ForeignKey(
        "resumes.Resume",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="applications",
    )

    # Immutable snapshot of the CV submitted with the application.
    submitted_resume_file = models.FileField(
        upload_to="application_resumes/",
        blank=True,
        null=True,
    )

    submitted_resume_filename = models.CharField(
        max_length=255,
        blank=True,
    )

    submitted_resume_type = models.CharField(
        max_length=10,
        blank=True,
    )

    cover_letter = models.TextField(blank=True)

    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.SUBMITTED,
    )

    applied_at = models.DateTimeField(auto_now_add=True)
    withdrawn_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-applied_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["job", "applicant"],
                name="unique_job_applicant",
            ),
        ]

        indexes = [
            models.Index(
                fields=["job", "status"],
                name="application_job_status_idx",
            ),
            models.Index(
                fields=["applicant", "applied_at"],
                name="application_applicant_date_idx",
            ),
        ]

    def clean(self):
        super().clean()

        if self.resume and self.resume.user_id != self.applicant_id:
            raise ValidationError({
                "resume": "The selected resume must belong to the applicant."
            })

        if self.job_id:
            from django.utils import timezone

            if self.job.status != self.job.Status.PUBLISHED:
                raise ValidationError({
                    "job": "Applications are only allowed for published jobs."
                })

            if (
                self.job.application_deadline
                and self.job.application_deadline < timezone.now()
            ):
                raise ValidationError({
                    "job": "The application deadline has passed."
                })

    def __str__(self):
        return f"{self.applicant.email} - {self.job.title}"


class ApplicationHistory(BaseModel):
    """Tracks every application status change."""

    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name="history",
    )

    previous_status = models.CharField(
        max_length=30,
        choices=JobApplication.Status.choices,
        blank=True,
    )

    new_status = models.CharField(
        max_length=30,
        choices=JobApplication.Status.choices,
    )

    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="application_status_changes",
    )

    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["application", "created_at"],
                name="application_history_date_idx",
            ),
        ]

    def __str__(self):
        return (
            f"{self.application_id}: "
            f"{self.previous_status} → {self.new_status}"
        )

class InternalRecruiterNote(BaseModel):
    """Private notes written by authorized company recruiters."""

    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name="internal_notes",
    )

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="internal_recruiter_notes",
    )

    content = models.TextField()

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["application", "created_at"],
                name="recruiter_note_app_date_idx",
            ),
        ]

    def __str__(self):
        return (
            f"Internal note for {self.application_id} "
            f"by {self.author_id}"
        )