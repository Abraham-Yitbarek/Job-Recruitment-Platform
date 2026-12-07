
from django.contrib import admin

from .models import CandidateMatch, JobRecommendation


@admin.register(JobRecommendation)
class JobRecommendationAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "job",
        "match_score",
        "is_dismissed",
        "generated_at",
    )

    search_fields = (
        "user__email",
        "job__title",
    )

    list_filter = (
        "is_dismissed",
        "generated_at",
    )

    readonly_fields = (
        "id",
        "generated_at",
        "created_at",
        "updated_at",
    )

    ordering = ("-match_score",)


@admin.register(CandidateMatch)
class CandidateMatchAdmin(admin.ModelAdmin):
    list_display = (
        "candidate",
        "job",
        "match_score",
        "generated_at",
    )

    search_fields = (
        "candidate__email",
        "job__title",
    )

    list_filter = (
        "generated_at",
    )

    readonly_fields = (
        "id",
        "generated_at",
        "created_at",
        "updated_at",
    )

    ordering = ("-match_score",)