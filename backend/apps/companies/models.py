
from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class Company(BaseModel):

    class VerificationStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        UNDER_REVIEW = "UNDER_REVIEW", "Under Review"
        VERIFIED = "VERIFIED", "Verified"
        REJECTED = "REJECTED", "Rejected"
        SUSPENDED = "SUSPENDED", "Suspended"

    class CompanySize(models.TextChoices):
        SIZE_1_10 = "1-10", "1-10 employees"
        SIZE_11_50 = "11-50", "11-50 employees"
        SIZE_51_200 = "51-200", "51-200 employees"
        SIZE_201_500 = "201-500", "201-500 employees"
        SIZE_501_1000 = "501-1000", "501-1000 employees"
        SIZE_1000_PLUS = "1000+", "1000+ employees"

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True)

    description = models.TextField(blank=True)
    website = models.URLField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)

    industry = models.CharField(max_length=150, blank=True)
    company_size = models.CharField(
        max_length=20,
        choices=CompanySize.choices,
        blank=True,
    )

    logo = models.ImageField(
        upload_to="companies/logos/",
        null=True,
        blank=True,
    )

    country = models.CharField(max_length=100)
    region = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, blank=True)
    address = models.CharField(max_length=255, blank=True)

    verification_status = models.CharField(
        max_length=20,
        choices=VerificationStatus.choices,
        default=VerificationStatus.PENDING,
        db_index=True,
    )

    verified_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["name"]
        indexes = [
            models.Index(
                fields=["verification_status", "created_at"],
                name="company_status_date_idx",
            ),
            models.Index(
                fields=["country", "city"],
                name="company_country_city_idx",
            ),
        ]

    def __str__(self):
        return self.name


class CompanyMembership(BaseModel):

    class Role(models.TextChoices):
        OWNER = "OWNER", "Owner"
        HR_MANAGER = "HR_MANAGER", "HR Manager"
        RECRUITER = "RECRUITER", "Recruiter"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ACTIVE = "ACTIVE", "Active"
        SUSPENDED = "SUSPENDED", "Suspended"
        REMOVED = "REMOVED", "Removed"

    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="memberships",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="company_memberships",
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.RECRUITER,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    invited_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="company_invitations_sent",
    )

    joined_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["company", "user"],
                name="unique_company_membership",
            ),
        ]
        indexes = [
            models.Index(
                fields=["user", "status"],
                name="membership_user_status_idx",
            ),
            models.Index(
                fields=["company", "status"],
                name="membership_company_status_idx",
            ),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.company.name} ({self.role})"


class CompanyDocument(BaseModel):

    class DocumentType(models.TextChoices):
        BUSINESS_LICENSE = "BUSINESS_LICENSE", "Business License"
        TAX_CERTIFICATE = "TAX_CERTIFICATE", "Tax Certificate"
        REGISTRATION_CERTIFICATE = (
            "REGISTRATION_CERTIFICATE",
            "Registration Certificate",
        )
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="documents",
    )

    document_type = models.CharField(
        max_length=30,
        choices=DocumentType.choices,
    )

    file = models.FileField(upload_to="companies/documents/")

    original_filename = models.CharField(max_length=255)
    file_size = models.PositiveBigIntegerField()
    mime_type = models.CharField(max_length=100, blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_company_documents",
    )

    reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["company", "status"],
                name="company_doc_status_idx",
            ),
        ]

    def __str__(self):
        return f"{self.company.name} - {self.get_document_type_display()}"


class CompanyVerificationHistory(BaseModel):

    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="verification_history",
    )

    previous_status = models.CharField(
        max_length=20,
        choices=Company.VerificationStatus.choices,
        blank=True,
    )

    new_status = models.CharField(
        max_length=20,
        choices=Company.VerificationStatus.choices,
    )

    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="company_verification_changes",
    )

    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"{self.company.name}: "
            f"{self.previous_status or 'Initial'} → {self.new_status}"
        )