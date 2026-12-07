
from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.common.models import BaseModel
from apps.companies.models import Company
from apps.profiles.models import Skill


class JobCategory(BaseModel):
    """Categories used to organize job postings."""

    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Job categories"

    def __str__(self):
        return self.name


class Job(BaseModel):
    """Represents a job vacancy published by a company."""

    class LocationType(models.TextChoices):
        ONSITE = "ONSITE", "On-site"
        REMOTE = "REMOTE", "Remote"
        HYBRID = "HYBRID", "Hybrid"

    class EmploymentType(models.TextChoices):
        FULL_TIME = "FULL_TIME", "Full-time"
        PART_TIME = "PART_TIME", "Part-time"
        CONTRACT = "CONTRACT", "Contract"
        TEMPORARY = "TEMPORARY", "Temporary"
        INTERNSHIP = "INTERNSHIP", "Internship"
        FREELANCE = "FREELANCE", "Freelance"

    class ExperienceLevel(models.TextChoices):
        ENTRY = "ENTRY", "Entry level"
        JUNIOR = "JUNIOR", "Junior"
        MID = "MID", "Mid level"
        SENIOR = "SENIOR", "Senior"
        LEAD = "LEAD", "Lead"
        EXECUTIVE = "EXECUTIVE", "Executive"

    class SalaryPeriod(models.TextChoices):
        HOURLY = "HOURLY", "Hourly"
        DAILY = "DAILY", "Daily"
        WEEKLY = "WEEKLY", "Weekly"
        MONTHLY = "MONTHLY", "Monthly"
        YEARLY = "YEARLY", "Yearly"

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PENDING_APPROVAL = "PENDING_APPROVAL", "Pending approval"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        PUBLISHED = "PUBLISHED", "Published"
        CLOSED = "CLOSED", "Closed"
        EXPIRED = "EXPIRED", "Expired"

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="jobs",
    )

    category = models.ForeignKey(
        JobCategory,
        on_delete=models.PROTECT,
        related_name="jobs",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_jobs",
    )

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280)

    description = models.TextField()
    responsibilities = models.TextField(blank=True)
    requirements = models.TextField(blank=True)

    location_type = models.CharField(
        max_length=20,
        choices=LocationType.choices,
        default=LocationType.ONSITE,
    )

    country = models.CharField(max_length=100)
    region = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, blank=True)

    employment_type = models.CharField(
        max_length=20,
        choices=EmploymentType.choices,
    )

    experience_level = models.CharField(
        max_length=20,
        choices=ExperienceLevel.choices,
    )

    min_experience_years = models.PositiveSmallIntegerField(
        default=0,
    )

    max_experience_years = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
    )

    salary_min = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )

    salary_max = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )

    salary_currency = models.CharField(
        max_length=3,
        default="ETB",
    )

    salary_period = models.CharField(
        max_length=20,
        choices=SalaryPeriod.choices,
        blank=True,
    )

    show_salary = models.BooleanField(default=True)

    application_deadline = models.DateTimeField(
        null=True,
        blank=True,
    )

    vacancies = models.PositiveIntegerField(default=1)

    status = models.CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.DRAFT,
        db_index=True,
    )

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_jobs",
    )

    approved_at = models.DateTimeField(null=True, blank=True)
    published_at = models.DateTimeField(null=True, blank=True)
    closed_at = models.DateTimeField(null=True, blank=True)

    rejection_reason = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["company", "slug"],
                name="unique_company_job_slug",
            ),
            models.CheckConstraint(
                condition=(
                    Q(salary_min__isnull=True)
                    | Q(salary_min__gte=0)
                ),
                name="job_salary_min_nonnegative",
            ),
            models.CheckConstraint(
                condition=(
                    Q(salary_max__isnull=True)
                    | Q(salary_max__gte=0)
                ),
                name="job_salary_max_nonnegative",
            ),
            models.CheckConstraint(
                condition=(
                    Q(salary_min__isnull=True)
                    | Q(salary_max__isnull=True)
                    | Q(salary_max__gte=models.F("salary_min"))
                ),
                name="job_valid_salary_range",
            ),
            models.CheckConstraint(
                condition=(
                    Q(max_experience_years__isnull=True)
                    | Q(max_experience_years__gte=models.F("min_experience_years"))
                ),
                name="job_valid_experience_range",
            ),
            models.CheckConstraint(
                condition=Q(vacancies__gte=1),
                name="job_vacancies_positive",
            ),
        ]
        indexes = [
            models.Index(
                fields=["status", "published_at"],
                name="job_status_published_idx",
            ),
            models.Index(
                fields=["country", "city"],
                name="job_country_city_idx",
            ),
            models.Index(
                fields=["category", "status"],
                name="job_category_status_idx",
            ),
            models.Index(
                fields=["company", "status"],
                name="job_company_status_idx",
            ),
            models.Index(
                fields=["application_deadline"],
                name="job_deadline_idx",
            ),
        ]

    def __str__(self):
        return self.title


class JobSkill(BaseModel):
    """Connects job postings with required or optional skills."""

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="job_skills",
    )

    skill = models.ForeignKey(
        Skill,
        on_delete=models.PROTECT,
        related_name="job_skills",
    )

    is_required = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["job", "skill"],
                name="unique_job_skill",
            ),
        ]

    def __str__(self):
        return f"{self.job.title} - {self.skill.name}"


class JobReviewHistory(BaseModel):
    """Records job approval and rejection decisions."""

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="review_history",
    )

    previous_status = models.CharField(
        max_length=25,
        choices=Job.Status.choices,
        blank=True,
    )

    new_status = models.CharField(
        max_length=25,
        choices=Job.Status.choices,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="job_reviews",
    )

    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.job.title}: {self.new_status}"


class SavedJob(BaseModel):
    """Jobs bookmarked by job seekers."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_jobs",
    )

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="saved_by_users",
    )

    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-saved_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "job"],
                name="unique_saved_job",
            ),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.job.title}"