
from django.urls import path

from .views import (
    CompanyAnalyticsView,
    JobViewTrackView,
)


urlpatterns = [
    path(
        "jobs/<uuid:job_id>/track/",
        JobViewTrackView.as_view(),
        name="job-view-track",
    ),

    path(
        "companies/<uuid:company_id>/",
        CompanyAnalyticsView.as_view(),
        name="company-analytics",
    ),
]