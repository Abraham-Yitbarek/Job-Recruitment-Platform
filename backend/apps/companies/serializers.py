
from rest_framework import serializers

from .models import (
    Company,
    CompanyDocument,
    CompanyMembership,
    CompanyVerificationHistory,
)


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = "__all__"
        read_only_fields = (
            "id",
            "verification_status",
            "verified_at",
            "created_at",
            "updated_at",
        )


class CompanyMembershipSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(
        source="company.name",
        read_only=True,
    )
    user_email = serializers.EmailField(
        source="user.email",
        read_only=True,
    )

    class Meta:
        model = CompanyMembership
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "role",
            "status",
            "invited_by",
            "joined_at",
            "created_at",
            "updated_at",
        )


class CompanyDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyDocument
        fields = "__all__"
        read_only_fields = (
            "id",
            "status",
            "reviewed_by",
            "reviewed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        )


class CompanyVerificationHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.EmailField(
        source="changed_by.email",
        read_only=True,
    )

    class Meta:
        model = CompanyVerificationHistory
        fields = "__all__"
        read_only_fields = "__all__"