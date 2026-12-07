
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(generics.ListAPIView):
    """Returns notifications belonging to the authenticated user."""

    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(
            user=self.request.user,
        )


class NotificationUnreadCountView(APIView):
    """Returns the number of unread notifications."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        unread_count = Notification.objects.filter(
            user=request.user,
            is_read=False,
        ).count()

        return Response({
            "unread_count": unread_count,
        })


class NotificationMarkReadView(APIView):
    """Marks one notification as read."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        notification = get_object_or_404(
            Notification,
            pk=pk,
            user=request.user,
        )

        if not notification.is_read:
            notification.is_read = True
            notification.read_at = timezone.now()

            notification.save(
                update_fields=[
                    "is_read",
                    "read_at",
                    "updated_at",
                ]
            )

        return Response({
            "message": "Notification marked as read.",
            "notification": NotificationSerializer(
                notification,
            ).data,
        })


class NotificationMarkAllReadView(APIView):
    """Marks all notifications belonging to the user as read."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        now = timezone.now()

        updated_count = Notification.objects.filter(
            user=request.user,
            is_read=False,
        ).update(
            is_read=True,
            read_at=now,
            updated_at=now,
        )

        return Response({
            "message": "All notifications marked as read.",
            "updated_count": updated_count,
        })


class NotificationDeleteView(generics.DestroyAPIView):
    """Allows users to delete their own notifications."""

    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(
            user=self.request.user,
        )