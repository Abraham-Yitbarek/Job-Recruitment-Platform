
import os

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models, transaction
from django.db.models import Q

from apps.common.models import BaseModel


def resume_upload_path(instance, filename):
    """Organize uploaded resumes by user ID."""
    extension = os.path.splitext(filename)[1].lower()
    return f"resumes/{instance.user_id}/{instance.id}{extension}"


def validate_resume_file(value):
    """Allow only PDF and DOCX resume files."""
    extension = os.path.splitext(value.name)[1].lower()

    if extension not in [".pdf", ".docx"]:
        raise ValidationError(
            "Only PDF and DOCX resume files are allowed."
        )


class Resume(BaseModel):
    """Stores job seeker resumes."""

    class FileType(models.TextChoices):
        PDF = "PDF", "PDF"
        DOCX = "DOCX", "DOCX"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="resumes",
    )

    title = models.CharField(max_length=255)

    file = models.FileField(
        upload_to=resume_upload_path,
        validators=[validate_resume_file],
    )

    original_filename = models.CharField(max_length=255)

    file_type = models.CharField(
        max_length=10,
        choices=FileType.choices,
    )

    file_size = models.PositiveBigIntegerField()

    is_default = models.BooleanField(default=False)

    class Meta:
        ordering = ["-is_default", "-created_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["user"],
                condition=Q(is_default=True),
                name="unique_default_resume_per_user",
            ),
        ]

        indexes = [
            models.Index(
                fields=["user", "is_default"],
                name="resume_user_default_idx",
            ),
        ]

    def clean(self):
        super().clean()

        if self.file:
            extension = os.path.splitext(self.file.name)[1].lower()

            if extension == ".pdf":
                self.file_type = self.FileType.PDF
            elif extension == ".docx":
                self.file_type = self.FileType.DOCX
            else:
                raise ValidationError({
                    "file": "Only PDF and DOCX files are allowed."
                })

    def save(self, *args, **kwargs):
        # Update metadata only when a new file is uploaded.
        if self.file and not self.file._committed:
            original_name = os.path.basename(self.file.name)
            extension = os.path.splitext(original_name)[1].lower()

            if extension == ".pdf":
                self.file_type = self.FileType.PDF
            elif extension == ".docx":
                self.file_type = self.FileType.DOCX
            else:
                raise ValidationError(
                    "Only PDF and DOCX files are allowed."
                )

            self.original_filename = original_name
            self.file_size = self.file.size

        with transaction.atomic():
            if self.is_default:
                type(self.user)._default_manager.select_for_update().get(
                    pk=self.user_id
                )

                Resume.objects.filter(
                    user_id=self.user_id,
                    is_default=True,
                ).exclude(
                    pk=self.pk,
                ).update(
                    is_default=False
                )

            super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} - {self.user.email}"