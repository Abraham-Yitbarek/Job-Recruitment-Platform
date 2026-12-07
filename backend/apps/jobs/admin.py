
from django.contrib import admin

from .models import (
    Job,
    JobCategory,
    JobReviewHistory,
    JobSkill,
    SavedJob,
)


class JobSkillInline(admin.TabularInline):
    model = JobSkill
    extra = 1


class JobReviewHistoryInline(admin.TabularInline):
    model = JobReviewHistory
    extra = 0
    readonly_fields = (
        "previous_status",
        "new_status",
        "reviewed_by",
        "notes",
        "created_at",
        "updated_at",
    )
    can_delete = False


@admin.register(JobCategory)
class JobCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active", "created_at")
    search_fields = ("name",)
    list_filter = ("is_active",)
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "company",
        "category",
        "employment_type",
        "location_type",
        "status",
        "created_at",
    )
    search_fields = (
        "title",
        "company__name",
        "city",
        "country",
    )
    list_filter = (
        "status",
        "employment_type",
        "experience_level",
        "location_type",
        "country",
    )
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = (
        "id",
        "approved_at",
        "published_at",
        "closed_at",
        "created_at",
        "updated_at",
    )
    autocomplete_fields = (
        "company",
        "category",
    )
    inlines = (
        JobSkillInline,
        JobReviewHistoryInline,
    )


@admin.register(JobSkill)
class JobSkillAdmin(admin.ModelAdmin):
    list_display = ("job", "skill", "is_required")
    search_fields = ("job__title", "skill__name")
    list_filter = ("is_required",)
    autocomplete_fields = ("job", "skill")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(JobReviewHistory)
class JobReviewHistoryAdmin(admin.ModelAdmin):
    list_display = (
        "job",
        "previous_status",
        "new_status",
        "reviewed_by",
        "created_at",
    )
    search_fields = ("job__title", "notes")
    list_filter = ("previous_status", "new_status")
    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
    )


@admin.register(SavedJob)
class SavedJobAdmin(admin.ModelAdmin):
    list_display = ("user", "job", "saved_at")
    search_fields = ("user__email", "job__title")
    readonly_fields = ("id", "saved_at", "created_at", "updated_at")