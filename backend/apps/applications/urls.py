
from django.urls import path

from .views import (
    ApplicationDetailView,
    ApplicationHistoryListView,
    ApplicationStatusUpdateView,
    ApplicationWithdrawView,
    CompanyApplicationListView,
    MyApplicationListCreateView,
)


urlpatterns = [
    # Applicant applications
    path(
        "my/",
        MyApplicationListCreateView.as_view(),
        name="my-applications",
    ),

    # Company applications
    path(
        "company/<uuid:company_id>/",
        CompanyApplicationListView.as_view(),
        name="company-applications",
    ),

    # Individual application
    path(
        "<uuid:pk>/",
        ApplicationDetailView.as_view(),
        name="application-detail",
    ),

    # Application status management
    path(
        "<uuid:pk>/status/",
        ApplicationStatusUpdateView.as_view(),
        name="application-status-update",
    ),

    # Withdraw application
    path(
        "<uuid:pk>/withdraw/",
        ApplicationWithdrawView.as_view(),
        name="application-withdraw",
    ),

    # Application status history
    path(
        "<uuid:pk>/history/",
        ApplicationHistoryListView.as_view(),
        name="application-history",
    ),
]