
from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Company,
    CompanyMembership,
    CompanyDocument,
    CompanyVerificationHistory,
)
from .serializers import (
    CompanySerializer,
    CompanyMembershipSerializer,
    CompanyInvitationSerializer,
    CompanyDocumentSerializer,
    CompanyDocumentReviewSerializer,
    CompanyVerificationSerializer,
    CompanyVerificationHistorySerializer,
)


class IsActiveCompanyMember(permissions.BasePermission):
    """
    Allows active company members to view company information.
    Only owners and HR managers can update company information.
    """

    def has_object_permission(self, request, view, obj):
        membership = CompanyMembership.objects.filter(
            company=obj,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
        ).first()

        if not membership:
            return False

        if request.method in permissions.SAFE_METHODS:
            return True

        return membership.role in [
            CompanyMembership.Role.OWNER,
            CompanyMembership.Role.HR_MANAGER,
        ]


def get_company_manager_membership(user, company):
    membership = CompanyMembership.objects.filter(
        company=company,
        user=user,
        status=CompanyMembership.Status.ACTIVE,
        role__in=[
            CompanyMembership.Role.OWNER,
            CompanyMembership.Role.HR_MANAGER,
        ],
    ).first()

    if not membership:
        raise PermissionDenied(
            "Only company owners and HR managers can manage company resources."
        )

    return membership


class CompanyListCreateView(generics.ListCreateAPIView):
    """
    Allows authenticated users to register companies
    and view companies where they have active memberships.
    """

    serializer_class = CompanySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Company.objects.filter(
            memberships__user=self.request.user,
            memberships__status=CompanyMembership.Status.ACTIVE,
        ).distinct()

    @transaction.atomic
    def perform_create(self, serializer):
        company = serializer.save()

        CompanyMembership.objects.create(
            company=company,
            user=self.request.user,
            role=CompanyMembership.Role.OWNER,
            status=CompanyMembership.Status.ACTIVE,
            joined_at=timezone.now(),
        )


class CompanyDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = CompanySerializer
    permission_classes = [
        permissions.IsAuthenticated,
        IsActiveCompanyMember,
    ]

    def get_queryset(self):
        return Company.objects.filter(
            memberships__user=self.request.user,
            memberships__status=CompanyMembership.Status.ACTIVE,
        ).distinct()


class CompanyInvitationCreateView(APIView):
    """
    Owners can invite HR managers and recruiters.
    HR managers can invite recruiters only.
    """

    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, company_id):
        company = get_object_or_404(Company, pk=company_id)

        inviter_membership = get_company_manager_membership(
            request.user,
            company,
        )

        serializer = CompanyInvitationSerializer(
            data=request.data,
            context={
                "request": request,
                "company": company,
            },
        )
        serializer.is_valid(raise_exception=True)

        invited_role = serializer.validated_data["role"]

        if (
            inviter_membership.role == CompanyMembership.Role.HR_MANAGER
            and invited_role != CompanyMembership.Role.RECRUITER
        ):
            raise PermissionDenied(
                "HR managers can only invite recruiters."
            )

        invited_user = serializer.validated_data["invited_user"]

        membership, created = CompanyMembership.objects.get_or_create(
            company=company,
            user=invited_user,
            defaults={
                "role": invited_role,
                "status": CompanyMembership.Status.PENDING,
                "invited_by": request.user,
            },
        )

        if not created:
            membership.role = invited_role
            membership.status = CompanyMembership.Status.PENDING
            membership.invited_by = request.user
            membership.joined_at = None
            membership.save()

        return Response(
            CompanyMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )


class CompanyMembershipListView(generics.ListAPIView):
    serializer_class = CompanyMembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        company = get_object_or_404(
            Company,
            pk=self.kwargs["company_id"],
        )

        get_company_manager_membership(
            self.request.user,
            company,
        )

        return CompanyMembership.objects.filter(
            company=company,
        ).select_related("company", "user", "invited_by")


class MyCompanyInvitationsView(generics.ListAPIView):
    serializer_class = CompanyMembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CompanyMembership.objects.filter(
            user=self.request.user,
            status=CompanyMembership.Status.PENDING,
        ).select_related("company", "user", "invited_by")


class CompanyInvitationResponseView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk, action):
        if action not in ["accept", "decline"]:
            return Response(
                {"detail": "Action must be accept or decline."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        membership = get_object_or_404(
            CompanyMembership.objects.select_for_update(),
            pk=pk,
            user=request.user,
            status=CompanyMembership.Status.PENDING,
        )

        if action == "accept":
            membership.status = CompanyMembership.Status.ACTIVE
            membership.joined_at = timezone.now()
            membership.save()

            return Response(
                CompanyMembershipSerializer(membership).data,
                status=status.HTTP_200_OK,
            )

        membership.delete()

        return Response(
            {"detail": "Company invitation declined."},
            status=status.HTTP_200_OK,
        )


class CompanyDocumentListCreateView(generics.ListCreateAPIView):
    serializer_class = CompanyDocumentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_company(self):
        return get_object_or_404(
            Company,
            pk=self.kwargs["company_id"],
        )

    def get_queryset(self):
        company = self.get_company()

        get_company_manager_membership(
            self.request.user,
            company,
        )

        return CompanyDocument.objects.filter(
            company=company,
        ).select_related("company", "reviewed_by")

    def perform_create(self, serializer):
        company = self.get_company()

        get_company_manager_membership(
            self.request.user,
            company,
        )

        serializer.save(company=company)


class IsStaffUser(permissions.BasePermission):
    """
    Restricts administrative operations to Django staff users.
    """

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class AdminCompanyListView(generics.ListAPIView):
    """
    Allows staff users to review all registered companies.
    """

    serializer_class = CompanySerializer
    permission_classes = [IsStaffUser]

    queryset = Company.objects.all().prefetch_related(
        "documents",
        "memberships",
    )


class AdminCompanyDocumentReviewView(APIView):
    """
    Allows staff users to approve or reject company documents.
    """

    permission_classes = [IsStaffUser]

    @transaction.atomic
    def post(self, request, pk):
        document = get_object_or_404(
            CompanyDocument.objects.select_for_update(),
            pk=pk,
        )

        serializer = CompanyDocumentReviewSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)

        document.status = serializer.validated_data["status"]
        document.rejection_reason = serializer.validated_data.get(
            "rejection_reason",
            "",
        )
        document.reviewed_by = request.user
        document.reviewed_at = timezone.now()
        document.save(
            update_fields=[
                "status",
                "rejection_reason",
                "reviewed_by",
                "reviewed_at",
                "updated_at",
            ]
        )

        return Response(
            CompanyDocumentSerializer(
                document,
                context={"request": request},
            ).data,
            status=status.HTTP_200_OK,
        )


class AdminCompanyVerificationView(APIView):
    """
    Allows staff users to change company verification status
    and records every decision in verification history.

    Verification requirements:
    - At least one approved document.
    - No pending documents.
    - Previously rejected documents do not block verification
      when an approved replacement exists.
    """

    permission_classes = [IsStaffUser]

    @transaction.atomic
    def post(self, request, pk):
        company = get_object_or_404(
            Company.objects.select_for_update(),
            pk=pk,
        )

        serializer = CompanyVerificationSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)

        previous_status = company.verification_status
        new_status = serializer.validated_data["status"]
        notes = serializer.validated_data.get("notes", "")

        if previous_status == new_status:
            return Response(
                {"detail": "Company already has this verification status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status == Company.VerificationStatus.VERIFIED:
            documents = CompanyDocument.objects.filter(
                company=company,
            )

            has_approved_document = documents.filter(
                status=CompanyDocument.Status.APPROVED,
            ).exists()

            has_pending_document = documents.filter(
                status=CompanyDocument.Status.PENDING,
            ).exists()

            if not has_approved_document:
                return Response(
                    {
                        "detail": (
                            "At least one company verification document "
                            "must be approved before verification."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if has_pending_document:
                return Response(
                    {
                        "detail": (
                            "All company documents must be reviewed "
                            "before verification."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            company.verified_at = timezone.now()

        else:
            company.verified_at = None

        company.verification_status = new_status

        company.save(
            update_fields=[
                "verification_status",
                "verified_at",
                "updated_at",
            ]
        )

        CompanyVerificationHistory.objects.create(
            company=company,
            previous_status=previous_status,
            new_status=new_status,
            changed_by=request.user,
            notes=notes,
        )

        return Response(
            CompanySerializer(company).data,
            status=status.HTTP_200_OK,
        )


class AdminCompanyVerificationHistoryView(generics.ListAPIView):
    """
    Allows staff users to inspect a company's verification history.
    """

    serializer_class = CompanyVerificationHistorySerializer
    permission_classes = [IsStaffUser]

    def get_queryset(self):
        company = get_object_or_404(
            Company,
            pk=self.kwargs["pk"],
        )

        return CompanyVerificationHistory.objects.filter(
            company=company,
        ).select_related("changed_by", "company")