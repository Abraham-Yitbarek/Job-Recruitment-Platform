
from django.urls import path

from .views import (
    CandidateMatchListView,
    JobRecommendationDismissView,
    JobRecommendationListView,
)


urlpatterns = [
    # Personalized job recommendations
    path(
        "jobs/",
        JobRecommendationListView.as_view(),
        name="job-recommendation-list",
    ),

    # Dismiss a recommendation
    path(
        "jobs/<uuid:pk>/dismiss/",
        JobRecommendationDismissView.as_view(),
        name="job-recommendation-dismiss",
    ),

    # Candidate matches for a specific job
    path(
        "jobs/<uuid:job_id>/candidates/",
        CandidateMatchListView.as_view(),
        name="candidate-match-list",
    ),
]