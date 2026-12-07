
from django.contrib import admin

from .models import (
    Education,
    Experience,
    JobSeekerProfile,
    Language,
    Skill,
    UserLanguage,
    UserSkill,
)


@admin.register(JobSeekerProfile)
class JobSeekerProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "phone",
        "country",
        "city",
        "is_profile_public",
        "created_at",
    )
    search_fields = (
        "user__email",
        "user__first_name",
        "user__last_name",
        "phone",
        "city",
    )
    list_filter = ("is_profile_public", "country")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "institution",
        "qualification",
        "field_of_study",
        "start_date",
        "end_date",
    )
    search_fields = (
        "user__email",
        "institution",
        "qualification",
        "field_of_study",
    )
    list_filter = ("country", "is_current")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "job_title",
        "company_name",
        "employment_type",
        "start_date",
        "end_date",
        "is_current",
    )
    search_fields = (
        "user__email",
        "job_title",
        "company_name",
    )
    list_filter = ("employment_type", "is_current")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active", "created_at")
    search_fields = ("name", "slug")
    list_filter = ("is_active",)
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(UserSkill)
class UserSkillAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "skill",
        "proficiency",
        "years_experience",
    )
    search_fields = ("user__email", "skill__name")
    list_filter = ("proficiency",)
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ("name", "created_at")
    search_fields = ("name",)
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(UserLanguage)
class UserLanguageAdmin(admin.ModelAdmin):
    list_display = ("user", "language", "proficiency")
    search_fields = ("user__email", "language__name")
    list_filter = ("proficiency",)
    readonly_fields = ("id", "created_at", "updated_at")