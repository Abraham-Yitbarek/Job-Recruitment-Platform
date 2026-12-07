
from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class Notification(BaseModel):
    """Stores in-app notifications for HireHub users."""

    class NotificationType(models.TextChoices):
        APPLICATION = "APPLICATION", "Application"
        JOB = "JOB", "Job"
        INTERVIEW = "INTERVIEW", "Interview"
        COMPANY = "COMPANY", "Company"
        SYSTEM = "SYSTEM", "System"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    title = models.CharField(max_length=255)
    message = models.TextField()

    notification_type = models.CharField(
        max_length=20,
        choices=NotificationType.choices,
        default=NotificationType.SYSTEM,
    )

    related_object_type = models.CharField(
        max_length=100,
        blank=True,
    )

    related_object_id = models.CharField(
        max_length=255,
        blank=True,
    )

    action_url = models.CharField(
        max_length=500,
        blank=True,
    )

    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["user", "is_read", "created_at"],
                name="notification_user_read_idx",
            ),
            models.Index(
                fields=["related_object_type", "related_object_id"],
                name="notification_related_obj_idx",
            ),
        ]

    def __str__(self):
        return f"{self.title} - {self.user.email}"


class EmailNotificationLog(BaseModel):
    """Tracks email notifications sent by HireHub."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        SENT = "SENT", "Sent"
        FAILED = "FAILED", "Failed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="email_notification_logs",
    )

    recipient_email = models.EmailField()
    subject = models.CharField(max_length=255)
    template_name = models.CharField(max_length=255)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    provider_message_id = models.CharField(
        max_length=255,
        blank=True,
    )

    error_message = models.TextField(blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["status", "created_at"],
                name="email_log_status_date_idx",
            ),
            models.Index(
                fields=["recipient_email", "created_at"],
                name="email_log_recipient_idx",
            ),
        ]

    def __str__(self):
        return f"{self.subject} - {self.recipient_email}"