
from django.urls import path

from .views import (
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
]