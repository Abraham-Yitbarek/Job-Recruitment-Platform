
from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),

    # Profiles API
    path("api/profiles/", include("apps.profiles.urls")),

    # Companies API
    path("api/companies/", include("apps.companies.urls")),

    # Jobs API
    path("api/jobs/", include("apps.jobs.urls")),

    # Resumes API
    path("api/resumes/", include("apps.resumes.urls")),

    # Applications API
    path("api/applications/", include("apps.applications.urls")),
]