
from django.contrib import admin

from .models import ApplicationHistory, JobApplication


class ApplicationHistoryInline(admin.TabularInline):
    model = ApplicationHistory
    extra = 0
    can_delete = False

    readonly_fields = (
        "previous_status",
        "new_status",
        "changed_by",
        "notes",
        "created_at",
        "updated_at",
    )


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = (
        "applicant",
        "job",
        "status",
        "applied_at",
    )

    search_fields = (
        "applicant__email",
        "job__title",
        "job__company__name",
    )

    list_filter = (
        "status",
        "applied_at",
    )

    readonly_fields = (
        "id",
        "applicant",
        "job",
        "resume",
        "submitted_resume_file",
        "submitted_resume_filename",
        "submitted_resume_type",
        "cover_letter",
        "applied_at",
        "withdrawn_at",
        "created_at",
        "updated_at",
    )

    inlines = (ApplicationHistoryInline,)

    ordering = ("-applied_at",)


@admin.register(ApplicationHistory)
class ApplicationHistoryAdmin(admin.ModelAdmin):
    list_display = (
        "application",
        "previous_status",
        "new_status",
        "changed_by",
        "created_at",
    )

    search_fields = (
        "application__applicant__email",
        "application__job__title",
        "notes",
    )

    list_filter = (
        "previous_status",
        "new_status",
        "created_at",
    )

    readonly_fields = (
        "id",
        "application",
        "previous_status",
        "new_status",
        "changed_by",
        "notes",
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)