
import hashlib

from django.db.models import Count
from django.shortcuts import get_object_or_404

from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.companies.models import Company, CompanyMembership
from apps.jobs.models import Job

from .models import JobView


class JobViewTrackView(APIView):
    """Records a view of a published job listing."""

    permission_classes = [permissions.AllowAny]

    def post(self, request, job_id):
        job = get_object_or_404(
            Job,
            pk=job_id,
            status=Job.Status.PUBLISHED,
        )

        user = (
            request.user
            if request.user.is_authenticated
            else None
        )

        session_hash = ""

        if user is None:
            if not request.session.session_key:
                request.session.create()

            session_hash = hashlib.sha256(
                request.session.session_key.encode("utf-8")
            ).hexdigest()

        JobView.objects.create(
            job=job,
            user=user,
            session_hash=session_hash,
        )

        return Response(
            {"message": "Job view recorded successfully."},
            status=status.HTTP_201_CREATED,
        )


class CompanyAnalyticsView(APIView):
    """Returns job-view analytics for an active company member."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, company_id):
        company = get_object_or_404(
            Company,
            pk=company_id,
        )

        is_member = CompanyMembership.objects.filter(
            company=company,
            user=request.user,
            status=CompanyMembership.Status.ACTIVE,
        ).exists()

        if not request.user.is_staff and not is_member:
            raise PermissionDenied(
                "You do not have permission to view this company's analytics."
            )

        jobs = Job.objects.filter(company=company)

        total_jobs = jobs.count()

        total_views = JobView.objects.filter(
            job__company=company,
        ).count()

        top_jobs = (
            jobs.annotate(view_count=Count("views"))
            .values("id", "title", "view_count")
            .order_by("-view_count", "title")[:10]
        )

        return Response({
            "company": company.name,
            "total_jobs": total_jobs,
            "total_views": total_views,
            "top_viewed_jobs": list(top_jobs),
        })