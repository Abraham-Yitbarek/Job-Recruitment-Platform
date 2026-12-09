
from django.urls import path

from .views import (
    AdminJobHistoryView,
    AdminJobListView,
    AdminJobPublishView,
    AdminJobReviewView,
    EmployerJobSubmitView,
    JobCategoryListView,
    JobDetailView,
    JobListCreateView,
    SavedJobDetailView,
    SavedJobListCreateView,
)


urlpatterns = [
    # Job categories
    path(
        "categories/",
        JobCategoryListView.as_view(),
        name="job-category-list",
    ),

    # Job postings
    path(
        "",
        JobListCreateView.as_view(),
        name="job-list-create",
    ),
    path(
        "<uuid:pk>/",
        JobDetailView.as_view(),
        name="job-detail",
    ),
    path(
        "<uuid:pk>/submit/",
        EmployerJobSubmitView.as_view(),
        name="employer-job-submit",
    ),

    # Saved jobs
    path(
        "saved/",
        SavedJobListCreateView.as_view(),
        name="saved-job-list-create",
    ),
    path(
        "saved/<uuid:pk>/",
        SavedJobDetailView.as_view(),
        name="saved-job-detail",
    ),

    # Admin job management
    path(
        "admin/",
        AdminJobListView.as_view(),
        name="admin-job-list",
    ),
    path(
        "admin/<uuid:pk>/review/",
        AdminJobReviewView.as_view(),
        name="admin-job-review",
    ),
    path(
        "admin/<uuid:pk>/publish/",
        AdminJobPublishView.as_view(),
        name="admin-job-publish",
    ),
    path(
        "admin/<uuid:pk>/history/",
        AdminJobHistoryView.as_view(),
        name="admin-job-history",
    ),
]