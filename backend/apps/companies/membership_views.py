
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Company, CompanyMembership
from .serializers import CompanyMembershipSerializer


def get_manager_membership(user, company):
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
            "Only company owners and HR managers can manage team members."
        )

    return membership


def validate_target_membership(manager, target):
    if target.role == CompanyMembership.Role.OWNER:
        raise PermissionDenied(
            "The company owner cannot be managed through this endpoint."
        )

    if (
        manager.role == CompanyMembership.Role.HR_MANAGER
        and target.role != CompanyMembership.Role.RECRUITER
    ):
        raise PermissionDenied(
            "HR managers can only manage recruiters."
        )


class CompanyMembershipDetailView(APIView):
    """
    Allows authorized company managers to update or remove team members.

    Owners can manage HR managers and recruiters.
    HR managers can manage recruiters only.
    """

    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def patch(self, request, company_id, membership_id):
        company = get_object_or_404(
            Company.objects.select_for_update(),
            pk=company_id,
        )

        manager = get_manager_membership(request.user, company)

        target = get_object_or_404(
            CompanyMembership.objects.select_for_update(),
            pk=membership_id,
            company=company,
        )

        validate_target_membership(manager, target)

        allowed_fields = {"role", "status"}
        submitted_fields = set(request.data.keys())

        if not submitted_fields:
            raise ValidationError(
                {"detail": "Provide a role or status to update."}
            )

        invalid_fields = submitted_fields - allowed_fields

        if invalid_fields:
            raise ValidationError({
                "detail": (
                    "Only role and status can be updated through this endpoint."
                )
            })

        if "role" in request.data:
            new_role = request.data["role"]

            valid_roles = [
                CompanyMembership.Role.HR_MANAGER,
                CompanyMembership.Role.RECRUITER,
            ]

            if new_role not in valid_roles:
                raise ValidationError({
                    "role": "Choose HR_MANAGER or RECRUITER."
                })

            if (
                manager.role == CompanyMembership.Role.HR_MANAGER
                and new_role != CompanyMembership.Role.RECRUITER
            ):
                raise PermissionDenied(
                    "HR managers cannot assign the HR_MANAGER role."
                )

            target.role = new_role

        if "status" in request.data:
            new_status = request.data["status"]

            valid_statuses = [
                CompanyMembership.Status.ACTIVE,
                CompanyMembership.Status.SUSPENDED,
            ]

            if new_status not in valid_statuses:
                raise ValidationError({
                    "status": "Choose ACTIVE or SUSPENDED."
                })

            if target.status == CompanyMembership.Status.PENDING:
                raise ValidationError({
                    "status": (
                        "Pending invitations cannot be suspended or reactivated."
                    )
                })

            target.status = new_status

        target.save()

        return Response(
            CompanyMembershipSerializer(
                target,
                context={"request": request},
            ).data,
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def delete(self, request, company_id, membership_id):
        company = get_object_or_404(
            Company.objects.select_for_update(),
            pk=company_id,
        )

        manager = get_manager_membership(request.user, company)

        target = get_object_or_404(
            CompanyMembership.objects.select_for_update(),
            pk=membership_id,
            company=company,
        )

        validate_target_membership(manager, target)

        target.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )