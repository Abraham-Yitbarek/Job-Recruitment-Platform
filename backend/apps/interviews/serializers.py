
from rest_framework import serializers

from .models import Interview, InterviewParticipant


class InterviewParticipantSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    class Meta:
        model = InterviewParticipant
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class InterviewSerializer(serializers.ModelSerializer):
    participants = InterviewParticipantSerializer(
        many=True,
        read_only=True,
    )

    applicant_email = serializers.EmailField(
        source="application.applicant.email",
        read_only=True,
    )

    job_title = serializers.CharField(
        source="application.job.title",
        read_only=True,
    )

    company_name = serializers.CharField(
        source="application.job.company.name",
        read_only=True,
    )

    class Meta:
        model = Interview
        fields = "__all__"
        read_only_fields = (
            "id",
            "scheduled_by",
            "created_at",
            "updated_at",
        )

    def validate(self, attrs):
        interview_type = attrs.get(
            "interview_type",
            getattr(
                self.instance,
                "interview_type",
                None,
            ),
        )

        meeting_url = attrs.get(
            "meeting_url",
            getattr(
                self.instance,
                "meeting_url",
                "",
            ),
        )

        location = attrs.get(
            "location",
            getattr(
                self.instance,
                "location",
                "",
            ),
        )

        if (
            interview_type == Interview.InterviewType.ONLINE
            and not meeting_url
        ):
            raise serializers.ValidationError({
                "meeting_url": "An online interview requires a meeting URL."
            })

        if (
            interview_type == Interview.InterviewType.IN_PERSON
            and not location
        ):
            raise serializers.ValidationError({
                "location": "An in-person interview requires a location."
            })

        return attrs