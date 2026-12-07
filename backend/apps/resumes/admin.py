
from django.contrib import admin

from .models import Resume


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "user",
        "file_type",
        "file_size",
        "is_default",
        "created_at",
    )

    search_fields = (
        "title",
        "user__email",
        "original_filename",
    )

    list_filter = (
        "file_type",
        "is_default",
        "created_at",
    )

    readonly_fields = (
        "id",
        "original_filename",
        "file_type",
        "file_size",
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)