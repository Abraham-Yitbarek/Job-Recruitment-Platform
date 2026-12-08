
from django.urls import path

from .views import (
    EducationDetailView,
    EducationListCreateView,
    ExperienceDetailView,
    ExperienceListCreateView,
    JobSeekerProfileView,
    LanguageCatalogListView,
    SkillCatalogListView,
    UserLanguageDetailView,
    UserLanguageListCreateView,
    UserSkillDetailView,
    UserSkillListCreateView,
)


urlpatterns = [
    # Job seeker profile
    path(
        "me/",
        JobSeekerProfileView.as_view(),
        name="my-profile",
    ),

    # Education
    path(
        "education/",
        EducationListCreateView.as_view(),
        name="education-list-create",
    ),
    path(
        "education/<uuid:pk>/",
        EducationDetailView.as_view(),
        name="education-detail",
    ),

    # Experience
    path(
        "experience/",
        ExperienceListCreateView.as_view(),
        name="experience-list-create",
    ),
    path(
        "experience/<uuid:pk>/",
        ExperienceDetailView.as_view(),
        name="experience-detail",
    ),

    # Skill catalogue
    path(
        "skill-catalog/",
        SkillCatalogListView.as_view(),
        name="skill-catalog",
    ),

    # User skills
    path(
        "skills/",
        UserSkillListCreateView.as_view(),
        name="user-skill-list-create",
    ),
    path(
        "skills/<uuid:pk>/",
        UserSkillDetailView.as_view(),
        name="user-skill-detail",
    ),

    # Language catalogue
    path(
        "language-catalog/",
        LanguageCatalogListView.as_view(),
        name="language-catalog",
    ),

    # User languages
    path(
        "languages/",
        UserLanguageListCreateView.as_view(),
        name="user-language-list-create",
    ),
    path(
        "languages/<uuid:pk>/",
        UserLanguageDetailView.as_view(),
        name="user-language-detail",
    ),
]