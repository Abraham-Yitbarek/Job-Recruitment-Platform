
from django.conf import settings
from django.db import models

from apps.common.models import UUIDModel


class JobView(UUIDModel):
    """Tracks views of published job listings."""

    job = models.ForeignKey(
        "jobs.Job",
        on_delete=models.CASCADE,
        related_name="views",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="job_views",
    )

    session_hash = models.CharField(
        max_length=64,
        blank=True,
        db_index=True,
    )

    viewed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-viewed_at"]
        indexes = [
            models.Index(
                fields=["job", "viewed_at"],
                name="jobview_job_date_idx",
            ),
            models.Index(
                fields=["user", "viewed_at"],
                name="jobview_user_date_idx",
            ),
        ]

    def __str__(self):
        return f"View of {self.job.title} at {self.viewed_at}"