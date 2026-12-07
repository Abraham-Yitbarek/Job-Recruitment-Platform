
from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.common.models import BaseModel


class JobSeekerProfile(BaseModel):
    """Additional professional information for a job seeker."""

    class Gender(models.TextChoices):
        MALE = "MALE", "Male"
        FEMALE = "FEMALE", "Female"
        OTHER = "OTHER", "Other"
        PREFER_NOT_TO_SAY = "PREFER_NOT_TO_SAY", "Prefer not to say"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="job_seeker_profile",
    )
    phone = models.CharField(max_length=30, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(
        max_length=30,
        choices=Gender.choices,
        blank=True,
    )
    professional_summary = models.TextField(blank=True)
    years_experience = models.PositiveSmallIntegerField(default=0)
    country = models.CharField(max_length=100, blank=True)
    region = models.CharField(max_length=100, blank=True)
    city = models.CharField(max_length=100, blank=True)
    address = models.CharField(max_length=255, blank=True)
    profile_picture = models.ImageField(
        upload_to="profiles/pictures/",
        null=True,
        blank=True,
    )
    linkedin_url = models.URLField(blank=True)
    portfolio_url = models.URLField(blank=True)
    is_profile_public = models.BooleanField(default=True)

    def __str__(self):
        return f"Profile: {self.user.email}"


class Education(BaseModel):
    """Educational history belonging to a job seeker."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="education_records",
    )
    institution = models.CharField(max_length=255)
    qualification = models.CharField(max_length=150)
    field_of_study = models.CharField(max_length=150, blank=True)
    country = models.CharField(max_length=100, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["-start_date"]
        verbose_name_plural = "Education records"
        constraints = [
            models.CheckConstraint(
                condition=Q(is_current=False) | Q(end_date__isnull=True),
                name="education_current_no_end_date",
            ),
            models.CheckConstraint(
                condition=(
                    Q(start_date__isnull=True)
                    | Q(end_date__isnull=True)
                    | Q(end_date__gte=models.F("start_date"))
                ),
                name="education_valid_date_range",
            ),
        ]

    def __str__(self):
        return f"{self.qualification} - {self.institution}"


class Experience(BaseModel):
    """Employment history belonging to a job seeker."""

    class EmploymentType(models.TextChoices):
        FULL_TIME = "FULL_TIME", "Full-time"
        PART_TIME = "PART_TIME", "Part-time"
        CONTRACT = "CONTRACT", "Contract"
        TEMPORARY = "TEMPORARY", "Temporary"
        INTERNSHIP = "INTERNSHIP", "Internship"
        FREELANCE = "FREELANCE", "Freelance"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="experiences",
    )
    company_name = models.CharField(max_length=255)
    job_title = models.CharField(max_length=255)
    employment_type = models.CharField(
        max_length=20,
        choices=EmploymentType.choices,
        blank=True,
    )
    location = models.CharField(max_length=255, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["-start_date"]
        constraints = [
            models.CheckConstraint(
                condition=Q(is_current=False) | Q(end_date__isnull=True),
                name="experience_current_no_end_date",
            ),
            models.CheckConstraint(
                condition=(
                    Q(end_date__isnull=True)
                    | Q(end_date__gte=models.F("start_date"))
                ),
                name="experience_valid_date_range",
            ),
        ]

    def __str__(self):
        return f"{self.job_title} at {self.company_name}"


class Skill(BaseModel):
    """Master list of professional skills."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class UserSkill(BaseModel):
    """Connects job seekers with their professional skills."""

    class Proficiency(models.TextChoices):
        BEGINNER = "BEGINNER", "Beginner"
        INTERMEDIATE = "INTERMEDIATE", "Intermediate"
        ADVANCED = "ADVANCED", "Advanced"
        EXPERT = "EXPERT", "Expert"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="user_skills",
    )
    skill = models.ForeignKey(
        Skill,
        on_delete=models.PROTECT,
        related_name="user_skills",
    )
    proficiency = models.CharField(
        max_length=20,
        choices=Proficiency.choices,
        default=Proficiency.BEGINNER,
    )
    years_experience = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["skill__name"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "skill"],
                name="unique_user_skill",
            ),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.skill.name}"


class Language(BaseModel):
    """Master list of languages."""

    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class UserLanguage(BaseModel):
    """Languages known by a job seeker."""

    class Proficiency(models.TextChoices):
        BASIC = "BASIC", "Basic"
        CONVERSATIONAL = "CONVERSATIONAL", "Conversational"
        PROFESSIONAL = "PROFESSIONAL", "Professional"
        FLUENT = "FLUENT", "Fluent"
        NATIVE = "NATIVE", "Native"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="user_languages",
    )
    language = models.ForeignKey(
        Language,
        on_delete=models.PROTECT,
        related_name="user_languages",
    )
    proficiency = models.CharField(
        max_length=20,
        choices=Proficiency.choices,
        default=Proficiency.BASIC,
    )

    class Meta:
        ordering = ["language__name"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "language"],
                name="unique_user_language",
            ),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.language.name}"