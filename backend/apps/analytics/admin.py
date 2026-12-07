
from django.contrib import admin

from .models import JobView


@admin.register(JobView)
class JobViewAdmin(admin.ModelAdmin):
    list_display = (
        "job",
        "user",
        "session_hash",
        "viewed_at",
    )

    search_fields = (
        "job__title",
        "user__email",
        "session_hash",
    )

    list_filter = (
        "viewed_at",
    )

    readonly_fields = (
        "id",
        "job",
        "user",
        "session_hash",
        "viewed_at",
    )

    ordering = ("-viewed_at",)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False