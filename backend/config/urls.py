
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),

    # Authentication
    path("api/auth/", include("apps.accounts.urls")),

    # Profiles
    path("api/profiles/", include("apps.profiles.urls")),

    # Companies
    path("api/companies/", include("apps.companies.urls")),

    # Jobs
    path("api/jobs/", include("apps.jobs.urls")),

    # Resumes
    path("api/resumes/", include("apps.resumes.urls")),

    # Applications
    path("api/applications/", include("apps.applications.urls")),

    # Interviews
    path("api/interviews/", include("apps.interviews.urls")),

    # Notifications
    path("api/notifications/", include("apps.notifications.urls")),

    # Analytics
    path("api/analytics/", include("apps.analytics.urls")),

    # Recommendations
    path("api/recommendations/", include("apps.recommendations.urls")),
]

# Serve uploaded media files during development
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )