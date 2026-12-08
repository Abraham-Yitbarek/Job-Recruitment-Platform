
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

    def perform_create(self, serializer):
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
        instance = serializer.instance

        old_file_name = (
            instance.file.name if instance.file else None
        )
        old_file_storage = instance.file.storage if instance.file else None

        updated_resume = serializer.save()

        new_file_name = (
            updated_resume.file.name if updated_resume.file else None
        )

        # Delete the previous file only after the database update succeeds.
        if (
            old_file_name
            and old_file_name != new_file_name
            and old_file_storage
        ):
            transaction.on_commit(
                lambda: old_file_storage.delete(old_file_name)
            )

    @transaction.atomic
    def perform_destroy(self, instance):
        file_name = instance.file.name if instance.file else None
        file_storage = instance.file.storage if instance.file else None

        instance.delete()

        # Delete the physical file after the database deletion succeeds.
        if file_name and file_storage:
            transaction.on_commit(
                lambda: file_storage.delete(file_name)
            )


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
            Resume.FileType.DOCX: (
                "application/vnd.openxmlformats-officedocument."
                "wordprocessingml.document"
            ),
        }

        return FileResponse(
            resume.file.open("rb"),
            as_attachment=True,
            filename=resume.original_filename or resume.file.name,
            content_type=content_types.get(
                resume.file_type,
                "application/octet-stream",
            ),
        )