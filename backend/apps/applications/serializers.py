
from django.utils import timezone
from rest_framework import serializers

from apps.resumes.models import Resume

from .models import ApplicationHistory, JobApplication


class JobApplicationSerializer(serializers.ModelSerializer):
    applicant_email = serializers.EmailField(
        source="applicant.email",
        read_only=True,
    )

    applicant_name = serializers.SerializerMethodField()

    job_title = serializers.CharField(
        source="job.title",
        read_only=True,
    )

    company_name = serializers.CharField(
        source="job.company.name",
        read_only=True,
    )

    resume = serializers.PrimaryKeyRelatedField(
        queryset=Resume.objects.all(),
        required=True,
        allow_null=False,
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

    def get_applicant_name(self, obj):
        first_name = (obj.applicant.first_name or "").strip()
        last_name = (obj.applicant.last_name or "").strip()

        full_name = f"{first_name} {last_name}".strip()

        return full_name or obj.applicant.email

    def validate_job(self, value):
        if value.status != value.Status.PUBLISHED:
            raise serializers.ValidationError(
                "You can only apply for published jobs."
            )

        if value.company.verification_status != "VERIFIED":
            raise serializers.ValidationError(
                "This company's verification is not complete."
            )

        if (
            value.application_deadline
            and value.application_deadline < timezone.now()
        ):
            raise serializers.ValidationError(
                "The application deadline has passed."
            )

        return value

    def validate_resume(self, value):
        request = self.context.get("request")

        if request and value.user_id != request.user.id:
            raise serializers.ValidationError(
                "You can only submit your own resume."
            )

        if not value.file:
            raise serializers.ValidationError(
                "The selected resume has no available file."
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

        read_only_fields = tuple(
            field.name
            for field in ApplicationHistory._meta.fields
        )