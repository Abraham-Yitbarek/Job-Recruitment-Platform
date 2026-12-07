
from django.contrib import admin

from .models import (
    Company,
    CompanyDocument,
    CompanyMembership,
    CompanyVerificationHistory,
)


class CompanyMembershipInline(admin.TabularInline):
    model = CompanyMembership
    extra = 0


class CompanyDocumentInline(admin.TabularInline):
    model = CompanyDocument
    extra = 0
    readonly_fields = ("created_at", "updated_at")


class CompanyVerificationHistoryInline(admin.TabularInline):
    model = CompanyVerificationHistory
    extra = 0
    readonly_fields = ("created_at",)


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "industry",
        "country",
        "verification_status",
        "created_at",
    )
    search_fields = ("name", "email", "industry", "city")
    list_filter = ("verification_status", "country", "industry")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
        "verified_at",
    )
    inlines = (
        CompanyMembershipInline,
        CompanyDocumentInline,
        CompanyVerificationHistoryInline,
    )


@admin.register(CompanyMembership)
class CompanyMembershipAdmin(admin.ModelAdmin):
    list_display = (
        "company",
        "user",
        "role",
        "status",
        "joined_at",
    )
    search_fields = ("company__name", "user__email")
    list_filter = ("role", "status")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(CompanyDocument)
class CompanyDocumentAdmin(admin.ModelAdmin):
    list_display = (
        "company",
        "document_type",
        "status",
        "reviewed_by",
        "created_at",
    )
    search_fields = ("company__name", "original_filename")
    list_filter = ("document_type", "status")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(CompanyVerificationHistory)
class CompanyVerificationHistoryAdmin(admin.ModelAdmin):
    list_display = (
        "company",
        "previous_status",
        "new_status",
        "changed_by",
        "created_at",
    )
    search_fields = ("company__name", "notes")
    list_filter = ("previous_status", "new_status")
    readonly_fields = ("id", "created_at", "updated_at")