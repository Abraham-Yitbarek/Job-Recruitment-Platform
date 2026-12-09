
from django.urls import path

from .views import (
    CompanyDetailView,
    CompanyListCreateView,
    CompanyInvitationCreateView,
    CompanyMembershipListView,
    MyCompanyInvitationsView,
    CompanyInvitationResponseView,
    CompanyDocumentListCreateView,
    AdminCompanyListView,
    AdminCompanyDocumentReviewView,
    AdminCompanyVerificationView,
    AdminCompanyVerificationHistoryView,
)

from .membership_views import CompanyMembershipDetailView


urlpatterns = [
    # Company registration and management
    path(
        "",
        CompanyListCreateView.as_view(),
        name="company-list-create",
    ),
    path(
        "<uuid:pk>/",
        CompanyDetailView.as_view(),
        name="company-detail",
    ),

    # Company membership and invitations
    path(
        "<uuid:company_id>/invitations/",
        CompanyInvitationCreateView.as_view(),
        name="company-invitation-create",
    ),
    path(
        "<uuid:company_id>/members/",
        CompanyMembershipListView.as_view(),
        name="company-members-list",
    ),
    path(
        "<uuid:company_id>/members/<uuid:membership_id>/",
        CompanyMembershipDetailView.as_view(),
        name="company-membership-detail",
    ),
    path(
        "invitations/",
        MyCompanyInvitationsView.as_view(),
        name="my-company-invitations",
    ),
    path(
        "invitations/<uuid:pk>/<str:action>/",
        CompanyInvitationResponseView.as_view(),
        name="company-invitation-response",
    ),

    # Company verification documents
    path(
        "<uuid:company_id>/documents/",
        CompanyDocumentListCreateView.as_view(),
        name="company-documents",
    ),

    # Administrator company management
    path(
        "admin/",
        AdminCompanyListView.as_view(),
        name="admin-company-list",
    ),
    path(
        "admin/documents/<uuid:pk>/review/",
        AdminCompanyDocumentReviewView.as_view(),
        name="admin-company-document-review",
    ),
    path(
        "admin/<uuid:pk>/verify/",
        AdminCompanyVerificationView.as_view(),
        name="admin-company-verification",
    ),
    path(
        "admin/<uuid:pk>/history/",
        AdminCompanyVerificationHistoryView.as_view(),
        name="admin-company-verification-history",
    ),
]