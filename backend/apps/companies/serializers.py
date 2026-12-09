
from pathlib import Path

from rest_framework import serializers

from apps.accounts.models import User

from .models import (
    Company,
    CompanyDocument,
    CompanyMembership,
    CompanyVerificationHistory,
)


class CompanyDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyDocument
        fields = "__all__"
        read_only_fields = (
            "id",
            "company",
            "original_filename",
            "file_size",
            "mime_type",
            "status",
            "reviewed_by",
            "reviewed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        )

    def validate_file(self, file):
        allowed_extensions = {".pdf", ".jpg", ".jpeg", ".png"}
        extension = Path(file.name).suffix.lower()

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only PDF, JPG, JPEG and PNG files are allowed."
            )

        max_size = 10 * 1024 * 1024

        if file.size > max_size:
            raise serializers.ValidationError(
                "The document cannot exceed 10 MB."
            )

        return file

    def create(self, validated_data):
        file = validated_data["file"]

        validated_data["original_filename"] = Path(file.name).name
        validated_data["file_size"] = file.size

        content_type = getattr(file, "content_type", "")
        validated_data["mime_type"] = content_type or ""

        return super().create(validated_data)


class CompanySerializer(serializers.ModelSerializer):
    documents = CompanyDocumentSerializer(
        many=True,
        read_only=True,
    )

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


class CompanyInvitationSerializer(serializers.Serializer):
    email = serializers.EmailField()
    role = serializers.ChoiceField(
        choices=[
            CompanyMembership.Role.HR_MANAGER,
            CompanyMembership.Role.RECRUITER,
        ],
    )

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        email = attrs["email"]
        company = self.context["company"]
        inviter = self.context["request"].user

        try:
            invited_user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            raise serializers.ValidationError({
                "email": "No HireHub account exists with this email address."
            })

        if invited_user == inviter:
            raise serializers.ValidationError({
                "email": "You cannot invite yourself."
            })

        if CompanyMembership.objects.filter(
            company=company,
            user=invited_user,
            status=CompanyMembership.Status.ACTIVE,
        ).exists():
            raise serializers.ValidationError({
                "email": "This user is already an active company member."
            })

        if CompanyMembership.objects.filter(
            company=company,
            user=invited_user,
            status=CompanyMembership.Status.PENDING,
        ).exists():
            raise serializers.ValidationError({
                "email": "This user already has a pending invitation."
            })

        attrs["invited_user"] = invited_user
        return attrs


class CompanyDocumentReviewSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=[
            CompanyDocument.Status.APPROVED,
            CompanyDocument.Status.REJECTED,
        ],
    )
    rejection_reason = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    def validate(self, attrs):
        if (
            attrs["status"] == CompanyDocument.Status.REJECTED
            and not attrs.get("rejection_reason", "").strip()
        ):
            raise serializers.ValidationError({
                "rejection_reason": (
                    "A reason is required when rejecting a document."
                )
            })

        if attrs["status"] == CompanyDocument.Status.APPROVED:
            attrs["rejection_reason"] = ""

        return attrs


class CompanyVerificationSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=[
            Company.VerificationStatus.UNDER_REVIEW,
            Company.VerificationStatus.VERIFIED,
            Company.VerificationStatus.REJECTED,
            Company.VerificationStatus.SUSPENDED,
        ],
    )
    notes = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    def validate(self, attrs):
        if (
            attrs["status"] == Company.VerificationStatus.REJECTED
            and not attrs.get("notes", "").strip()
        ):
            raise serializers.ValidationError({
                "notes": "Please provide a reason for rejecting the company."
            })

        if (
            attrs["status"] == Company.VerificationStatus.SUSPENDED
            and not attrs.get("notes", "").strip()
        ):
            raise serializers.ValidationError({
                "notes": "Please provide a reason for suspending the company."
            })

        return attrs


class CompanyVerificationHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.EmailField(
        source="changed_by.email",
        read_only=True,
    )

    class Meta:
        model = CompanyVerificationHistory
        fields = "__all__"
        read_only_fields = (
            "id",
            "company",
            "previous_status",
            "new_status",
            "changed_by",
            "notes",
            "created_at",
            "updated_at",
        )