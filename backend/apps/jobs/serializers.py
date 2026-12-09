
from rest_framework import serializers

from .models import (
    Job,
    JobCategory,
    JobReviewHistory,
    JobSkill,
    SavedJob,
)


class JobCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = JobCategory
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class JobSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(
        source="skill.name",
        read_only=True,
    )

    class Meta:
        model = JobSkill
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class JobSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(
        source="company.name",
        read_only=True,
    )

    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    job_skills = JobSkillSerializer(many=True, read_only=True)

    class Meta:
        model = Job
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_by",
            "status",
            "approved_by",
            "approved_at",
            "published_at",
            "closed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        )


class JobReviewHistorySerializer(serializers.ModelSerializer):
    reviewed_by_email = serializers.EmailField(
        source="reviewed_by.email",
        read_only=True,
    )

    class Meta:
        model = JobReviewHistory
        fields = "__all__"
        read_only_fields = (
            "id",
            "job",
            "previous_status",
            "new_status",
            "reviewed_by",
            "notes",
            "created_at",
            "updated_at",
            "reviewed_by_email",
        )


class SavedJobSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(
        source="job.title",
        read_only=True,
    )

    class Meta:
        model = SavedJob
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "saved_at",
            "created_at",
            "updated_at",
        )