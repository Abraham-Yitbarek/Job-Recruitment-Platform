
from rest_framework import serializers

from .models import CandidateMatch, JobRecommendation


class JobRecommendationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(
        source="job.title",
        read_only=True,
    )

    company_name = serializers.CharField(
        source="job.company.name",
        read_only=True,
    )

    class Meta:
        model = JobRecommendation
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "match_score",
            "explanation",
            "generated_at",
            "created_at",
            "updated_at",
        )


class CandidateMatchSerializer(serializers.ModelSerializer):
    candidate_email = serializers.EmailField(
        source="candidate.email",
        read_only=True,
    )

    candidate_name = serializers.SerializerMethodField()

    class Meta:
        model = CandidateMatch
        fields = "__all__"
        read_only_fields = (
            "id",
            "candidate",
            "match_score",
            "explanation",
            "generated_at",
            "created_at",
            "updated_at",
        )

    def get_candidate_name(self, obj):
        return f"{obj.candidate.first_name} {obj.candidate.last_name}".strip()