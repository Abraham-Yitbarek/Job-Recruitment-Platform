
from rest_framework import serializers

from .models import JobView


class JobViewSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(
        source="job.title",
        read_only=True,
    )

    class Meta:
        model = JobView
        fields = "__all__"
        read_only_fields = (
            "id",
            "job",
            "user",
            "session_hash",
            "viewed_at",
        )