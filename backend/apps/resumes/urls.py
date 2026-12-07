
from django.urls import path

from .views import (
    ResumeDetailView,
    ResumeDownloadView,
    ResumeListCreateView,
)


urlpatterns = [
    path(
        "",
        ResumeListCreateView.as_view(),
        name="resume-list-create",
    ),

    path(
        "<uuid:pk>/",
        ResumeDetailView.as_view(),
        name="resume-detail",
    ),

    path(
        "<uuid:pk>/download/",
        ResumeDownloadView.as_view(),
        name="resume-download",
    ),
]