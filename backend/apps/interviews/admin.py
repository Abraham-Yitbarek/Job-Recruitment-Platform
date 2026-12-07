
from django.contrib import admin

from .models import Interview, InterviewParticipant


class InterviewParticipantInline(admin.TabularInline):
    model = InterviewParticipant
    extra = 1


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = (
        "application",
        "interview_type",
        "scheduled_at",
        "duration_minutes",
        "status",
        "outcome",
    )

    search_fields = (
        "application__applicant__email",
        "application__job__title",
        "application__job__company__name",
    )

    list_filter = (
        "interview_type",
        "status",
        "outcome",
        "scheduled_at",
    )

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
    )

    inlines = (InterviewParticipantInline,)

    ordering = ("-scheduled_at",)


@admin.register(InterviewParticipant)
class InterviewParticipantAdmin(admin.ModelAdmin):
    list_display = (
        "interview",
        "user",
        "external_name",
        "external_email",
        "role",
    )

    search_fields = (
        "user__email",
        "external_name",
        "external_email",
    )

    list_filter = ("role",)

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)