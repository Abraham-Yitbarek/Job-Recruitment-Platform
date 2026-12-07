
from rest_framework import serializers

from .models import ApplicationHistory, JobApplication


class JobApplicationSerializer(serializers.ModelSerializer):
    applicant_email = serializers.EmailField(
        source="applicant.email",
        read_only=True,
    )

    job_title = serializers.CharField(
        source="job.title",
        read_only=True,
    )

    company_name = serializers.CharField(
        source="job.company.name",
        read_only=True,
    )

    class Meta:
        model = JobApplication
        fields = "__all__"

        read_only_fields = (
            "id",
            "applicant",
            "status",
            "submitted_resume_file",
            "submitted_resume_filename",
            "submitted_resume_type",
            "applied_at",
            "withdrawn_at",
            "created_at",
            "updated_at",
        )

    def validate_resume(self, value):
        request = self.context.get("request")

        if value and request and value.user_id != request.user.id:
            raise serializers.ValidationError(
                "You can only submit your own resume."
            )

        return value


class ApplicationHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.EmailField(
        source="changed_by.email",
        read_only=True,
    )

    class Meta:
        model = ApplicationHistory
        fields = "__all__"

        read_only_fields = "__all__"