
import logging

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from .models import EmailNotificationLog, Notification


logger = logging.getLogger(__name__)


def send_application_confirmation(application):
    """
    Creates an in-app notification and sends an email
    confirming successful job application submission.
    """

    applicant = application.applicant
    job = application.job
    company = job.company

    notification = Notification.objects.create(
        user=applicant,
        title="Application submitted successfully",
        message=(
            f"Your application for {job.title} at {company.name} "
            "has been submitted successfully. You can track its "
            "progress from your applications dashboard."
        ),
        notification_type=Notification.NotificationType.APPLICATION,
        related_object_type="JobApplication",
        related_object_id=str(application.id),
        action_url="/job-seeker/applications",
    )

    recipient_email = applicant.email
    subject = f"Application confirmation - {job.title}"

    email_log = EmailNotificationLog.objects.create(
        user=applicant,
        recipient_email=recipient_email,
        subject=subject,
        template_name="application_confirmation",
        status=EmailNotificationLog.Status.PENDING,
    )

    try:
        message = (
            f"Hello {applicant.first_name or 'there'},\n\n"
            "Your job application has been submitted successfully.\n\n"
            f"Position: {job.title}\n"
            f"Company: {company.name}\n"
            f"Application ID: {application.id}\n\n"
            "You can log in to HireHub to track your application "
            "status and view its history.\n\n"
            "Thank you for using HireHub!\n\n"
            "HireHub Recruitment Team"
        )

        sent_count = send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient_email],
            fail_silently=False,
        )

        if sent_count:
            email_log.status = EmailNotificationLog.Status.SENT
            email_log.sent_at = timezone.now()
        else:
            email_log.status = EmailNotificationLog.Status.FAILED
            email_log.error_message = "Email provider did not confirm delivery."

    except Exception as exc:
        logger.exception(
            "Failed to send application confirmation email "
            "for application %s",
            application.id,
        )

        email_log.status = EmailNotificationLog.Status.FAILED
        email_log.error_message = str(exc)

    email_log.save(
        update_fields=[
            "status",
            "sent_at",
            "error_message",
            "updated_at",
        ]
    )

    return notification, email_log