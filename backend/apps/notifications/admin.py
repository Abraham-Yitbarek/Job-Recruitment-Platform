
from django.contrib import admin

from .models import EmailNotificationLog, Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "user",
        "notification_type",
        "is_read",
        "created_at",
    )

    search_fields = (
        "title",
        "message",
        "user__email",
    )

    list_filter = (
        "notification_type",
        "is_read",
        "created_at",
    )

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)


@admin.register(EmailNotificationLog)
class EmailNotificationLogAdmin(admin.ModelAdmin):
    list_display = (
        "subject",
        "recipient_email",
        "status",
        "sent_at",
        "created_at",
    )

    search_fields = (
        "subject",
        "recipient_email",
        "template_name",
        "provider_message_id",
    )

    list_filter = (
        "status",
        "created_at",
        "sent_at",
    )

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
        "sent_at",
    )

    ordering = ("-created_at",)