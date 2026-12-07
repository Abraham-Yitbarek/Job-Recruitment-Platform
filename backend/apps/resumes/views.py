
from django.db import transaction
from django.http import FileResponse
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError

from .models import Resume
from .serializers import ResumeSerializer


class ResumeListCreateView(generics.ListCreateAPIView):
    """
    Allows authenticated users to list and upload
    their own resumes.
    """

    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user,
        )

    @transaction.atomic
    def perform_create(self, serializer):
        is_default = serializer.validated_data.get(
            "is_default",
            False,
        )

        if is_default:
            Resume.objects.filter(
                user=self.request.user,
                is_default=True,
            ).update(is_default=False)

        serializer.save(user=self.request.user)


class ResumeDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Allows users to view, update, and delete
    their own resumes.
    """

    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user,
        )

    @transaction.atomic
    def perform_update(self, serializer):
        is_default = serializer.validated_data.get(
            "is_default",
            serializer.instance.is_default,
        )

        if is_default:
            Resume.objects.filter(
                user=self.request.user,
                is_default=True,
            ).exclude(
                pk=serializer.instance.pk,
            ).update(is_default=False)

        serializer.save()


class ResumeDownloadView(generics.GenericAPIView):
    """Allows users to download their own resume files."""

    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user,
        )

    def get(self, request, *args, **kwargs):
        resume = get_object_or_404(
            self.get_queryset(),
            pk=kwargs["pk"],
        )

        if not resume.file:
            raise ValidationError(
                "This resume does not have an available file."
            )

        content_types = {
            Resume.FileType.PDF: "application/pdf",
            Resume.FileType.DOCX:
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }

        return FileResponse(
            resume.file.open("rb"),
            as_attachment=True,
            filename=resume.original_filename,
            content_type=content_types.get(
                resume.file_type,
                "application/octet-stream",
            ),
        )