
from rest_framework import serializers

from .models import (
    Education,
    Experience,
    JobSeekerProfile,
    Language,
    Skill,
    UserLanguage,
    UserSkill,
)


class JobSeekerProfileSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(
        source="user.first_name",
        required=False,
        allow_blank=True,
    )

    last_name = serializers.CharField(
        source="user.last_name",
        required=False,
        allow_blank=True,
    )

    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    class Meta:
        model = JobSeekerProfile
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "created_at",
            "updated_at",
        )

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})

        if user_data:
            user = instance.user

            for field, value in user_data.items():
                setattr(user, field, value)

            user.save(update_fields=list(user_data.keys()))

        return super().update(instance, validated_data)


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "created_at",
            "updated_at",
        )


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "created_at",
            "updated_at",
        )


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class UserSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(
        source="skill.name",
        read_only=True,
    )

    class Meta:
        model = UserSkill
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "created_at",
            "updated_at",
        )


class LanguageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Language
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class UserLanguageSerializer(serializers.ModelSerializer):
    language_name = serializers.CharField(
        source="language.name",
        read_only=True,
    )

    class Meta:
        model = UserLanguage
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "created_at",
            "updated_at",
        )


class CandidateProfileSerializer(serializers.ModelSerializer):
    """
    Read-only professional profile displayed to authorized employers.

    Sensitive personal information such as phone number, date of birth,
    gender, and private address is intentionally excluded.
    """

    first_name = serializers.CharField(
        source="user.first_name",
        read_only=True,
    )

    last_name = serializers.CharField(
        source="user.last_name",
        read_only=True,
    )

    email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    education = serializers.SerializerMethodField()
    experience = serializers.SerializerMethodField()
    skills = serializers.SerializerMethodField()
    languages = serializers.SerializerMethodField()

    class Meta:
        model = JobSeekerProfile
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "professional_summary",
            "years_experience",
            "country",
            "region",
            "city",
            "profile_picture",
            "linkedin_url",
            "portfolio_url",
            "education",
            "experience",
            "skills",
            "languages",
        ]
        read_only_fields = fields

    def get_education(self, obj):
        records = Education.objects.filter(
            user_id=obj.user_id,
        )
        return EducationSerializer(records, many=True).data

    def get_experience(self, obj):
        records = Experience.objects.filter(
            user_id=obj.user_id,
        )
        return ExperienceSerializer(records, many=True).data

    def get_skills(self, obj):
        records = UserSkill.objects.filter(
            user_id=obj.user_id,
        ).select_related("skill")

        return UserSkillSerializer(records, many=True).data

    def get_languages(self, obj):
        records = UserLanguage.objects.filter(
            user_id=obj.user_id,
        ).select_related("language")

        return UserLanguageSerializer(records, many=True).data