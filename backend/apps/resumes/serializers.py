
import os

from rest_framework import serializers

from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Resume
        fields = "__all__"

        read_only_fields = (
            "id",
            "user",
            "original_filename",
            "file_type",
            "file_size",
            "created_at",
            "updated_at",
        )

    def get_file_url(self, obj):
        request = self.context.get("request")

        if not obj.file:
            return None

        url = obj.file.url

        if request:
            return request.build_absolute_uri(url)

        return url

    def validate_file(self, value):
        extension = os.path.splitext(value.name)[1].lower()

        if extension not in [".pdf", ".docx"]:
            raise serializers.ValidationError(
                "Only PDF and DOCX files are allowed."
            )

        max_size = 5 * 1024 * 1024

        if value.size > max_size:
            raise serializers.ValidationError(
                "Resume file size cannot exceed 5 MB."
            )

        return value

    def validate_title(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Resume title cannot be empty."
            )

        return value