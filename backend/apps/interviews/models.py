
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q

from apps.common.models import BaseModel


class Interview(BaseModel):
    """Represents an interview scheduled for a job application."""

    class InterviewType(models.TextChoices):
        IN_PERSON = "IN_PERSON", "In Person"
        ONLINE = "ONLINE", "Online"
        PHONE = "PHONE", "Phone"

    class Status(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled"
        RESCHEDULED = "RESCHEDULED", "Rescheduled"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"
        NO_SHOW = "NO_SHOW", "No Show"

    class Outcome(models.TextChoices):
        PASSED = "PASSED", "Passed"
        FAILED = "FAILED", "Failed"
        PENDING = "PENDING", "Pending"
        ADDITIONAL_ROUND = "ADDITIONAL_ROUND", "Additional Round"

    application = models.ForeignKey(
        "applications.JobApplication",
        on_delete=models.CASCADE,
        related_name="interviews",
    )

    scheduled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="scheduled_interviews",
    )

    interview_type = models.CharField(
        max_length=20,
        choices=InterviewType.choices,
    )

    scheduled_at = models.DateTimeField()

    duration_minutes = models.PositiveIntegerField(default=60)

    location = models.CharField(
        max_length=500,
        blank=True,
    )

    meeting_url = models.URLField(
        blank=True,
    )

    instructions = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SCHEDULED,
    )

    feedback = models.TextField(blank=True)

    outcome = models.CharField(
        max_length=30,
        choices=Outcome.choices,
        default=Outcome.PENDING,
    )

    class Meta:
        ordering = ["scheduled_at"]

        indexes = [
            models.Index(
                fields=["scheduled_at", "status"],
                name="interview_schedule_status_idx",
            ),
            models.Index(
                fields=["application", "scheduled_at"],
                name="interview_application_date_idx",
            ),
        ]

        constraints = [
            models.CheckConstraint(
                condition=Q(duration_minutes__gte=1),
                name="interview_duration_positive",
            ),
        ]

    def clean(self):
        super().clean()

        if self.interview_type == self.InterviewType.ONLINE:
            if not self.meeting_url:
                raise ValidationError({
                    "meeting_url": "An online interview requires a meeting URL."
                })

        if self.interview_type == self.InterviewType.IN_PERSON:
            if not self.location:
                raise ValidationError({
                    "location": "An in-person interview requires a location."
                })

    def __str__(self):
        return (
            f"Interview - {self.application.applicant.email} "
            f"- {self.scheduled_at}"
        )


class InterviewParticipant(BaseModel):
    """Represents an internal or external interview participant."""

    class Role(models.TextChoices):
        INTERVIEWER = "INTERVIEWER", "Interviewer"
        OBSERVER = "OBSERVER", "Observer"
        HR_REPRESENTATIVE = "HR_REPRESENTATIVE", "HR Representative"

    interview = models.ForeignKey(
        Interview,
        on_delete=models.CASCADE,
        related_name="participants",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="interview_participations",
    )

    external_name = models.CharField(
        max_length=255,
        blank=True,
    )

    external_email = models.EmailField(
        blank=True,
    )

    role = models.CharField(
        max_length=30,
        choices=Role.choices,
        default=Role.INTERVIEWER,
    )

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(
                        user__isnull=False,
                        external_name="",
                        external_email="",
                    )
                    | Q(
                        user__isnull=True,
                    )
                    & ~Q(external_name="")
                    & ~Q(external_email="")
                ),
                name="interview_participant_valid_contact",
            ),
            models.UniqueConstraint(
                fields=["interview", "user"],
                condition=Q(user__isnull=False),
                name="unique_internal_interview_participant",
            ),
            models.UniqueConstraint(
                fields=["interview", "external_email"],
                condition=~Q(external_email=""),
                name="unique_external_interview_participant",
            ),
        ]

    def clean(self):
        super().clean()

        if self.user_id:
            if self.external_name or self.external_email:
                raise ValidationError(
                    "Internal participants cannot have external contact details."
                )
        elif not self.external_name or not self.external_email:
            raise ValidationError(
                "External participants require both a name and an email address."
            )

    def __str__(self):
        if self.user_id:
            return f"{self.user.email} - {self.interview_id}"

        return f"{self.external_name} - {self.interview_id}"