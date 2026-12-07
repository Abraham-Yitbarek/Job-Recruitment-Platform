
from rest_framework import serializers

from .models import EmailNotificationLog, Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "title",
            "message",
            "notification_type",
            "related_object_type",
            "related_object_id",
            "action_url",
            "created_at",
            "updated_at",
        )


class EmailNotificationLogSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    class Meta:
        model = EmailNotificationLog
        fields = "__all__"
        read_only_fields = "__all__"