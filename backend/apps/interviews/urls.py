
from django.urls import path

from .views import (
    InterviewCancelView,
    InterviewDetailView,
    InterviewListCreateView,
    InterviewParticipantListCreateView,
)


urlpatterns = [
    # List and schedule interviews
    path(
        "",
        InterviewListCreateView.as_view(),
        name="interview-list-create",
    ),

    # Individual interview details and updates
    path(
        "<uuid:pk>/",
        InterviewDetailView.as_view(),
        name="interview-detail",
    ),

    # Cancel interview
    path(
        "<uuid:pk>/cancel/",
        InterviewCancelView.as_view(),
        name="interview-cancel",
    ),

    # Interview participants
    path(
        "<uuid:interview_id>/participants/",
        InterviewParticipantListCreateView.as_view(),
        name="interview-participants",
    ),
]