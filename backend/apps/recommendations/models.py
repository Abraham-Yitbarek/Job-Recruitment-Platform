
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from apps.common.models import BaseModel


class JobRecommendation(BaseModel):
    """Stores personalized job recommendations for job seekers."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="job_recommendations",
    )

    job = models.ForeignKey(
        "jobs.Job",
        on_delete=models.CASCADE,
        related_name="recommendations",
    )

    match_score = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    explanation = models.JSONField(
        default=dict,
        blank=True,
    )

    generated_at = models.DateTimeField(auto_now=True)

    is_dismissed = models.BooleanField(default=False)

    class Meta:
        ordering = ["-match_score", "-generated_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["user", "job"],
                name="unique_user_job_recommendation",
            ),
            models.CheckConstraint(
                condition=Q(match_score__gte=0) & Q(match_score__lte=100),
                name="job_recommendation_score_valid",
            ),
        ]

        indexes = [
            models.Index(
                fields=["user", "is_dismissed", "-match_score"],
                name="recommendation_user_score_idx",
            ),
            models.Index(
                fields=["job", "-match_score"],
                name="recommendation_job_score_idx",
            ),
        ]

    def __str__(self):
        return f"{self.job.title} - {self.user.email} ({self.match_score}%)"


class CandidateMatch(BaseModel):
    """Stores candidate matching scores for recruiters."""

    job = models.ForeignKey(
        "jobs.Job",
        on_delete=models.CASCADE,
        related_name="candidate_matches",
    )

    candidate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="candidate_matches",
    )

    match_score = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    explanation = models.JSONField(
        default=dict,
        blank=True,
    )

    generated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-match_score", "-generated_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["job", "candidate"],
                name="unique_job_candidate_match",
            ),
            models.CheckConstraint(
                condition=Q(match_score__gte=0) & Q(match_score__lte=100),
                name="candidate_match_score_valid",
            ),
        ]

        indexes = [
            models.Index(
                fields=["job", "-match_score"],
                name="candidate_match_job_score_idx",
            ),
            models.Index(
                fields=["candidate", "-match_score"],
                name="candidate_match_user_score_idx",
            ),
        ]

    def __str__(self):
        return f"{self.candidate.email} - {self.job.title} ({self.match_score}%)"