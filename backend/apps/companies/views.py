
from django.db import transaction
from django.utils import timezone

from rest_framework import generics, permissions

from .models import Company, CompanyMembership
from .serializers import CompanySerializer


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