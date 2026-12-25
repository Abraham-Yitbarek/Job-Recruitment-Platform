
import logging

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from .models import EmailNotificationLog, Notification


logger = logging.getLogger(__name__)


def _send_notification_email(
    user,
    subject,
    message,
    template_name,
):
    email_log = EmailNotificationLog.objects.create(
        user=user,
        recipient_email=user.email,
        subject=subject,
        template_name=template_name,
        status=EmailNotificationLog.Status.PENDING,
    )

    try:
        sent_count = send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )

        if sent_count:
            email_log.status = EmailNotificationLog.Status.SENT
            email_log.sent_at = timezone.now()
        else:
            email_log.status = EmailNotificationLog.Status.FAILED
            email_log.error_message = (
                "Email provider did not confirm delivery."
            )

    except Exception as exc:
        logger.exception(
            "Failed to send notification email to %s",
            user.email,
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

    return email_log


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

    subject = f"Application confirmation - {job.title}"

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

    email_log = _send_notification_email(
        user=applicant,
        subject=subject,
        message=message,
        template_name="application_confirmation",
    )

    return notification, email_log


def send_interview_notification(interview, event="scheduled"):
    """
    Creates an in-app notification and sends an email
    to the applicant about an interview event.

    Supported events:
    scheduled, rescheduled, cancelled, completed,
    and outcome_updated.
    """

    application = interview.application
    applicant = application.applicant
    job = application.job
    company = job.company

    event_details = {
        "scheduled": {
            "title": "Interview scheduled",
            "subject": f"Interview scheduled - {job.title}",
            "message": (
                f"An interview has been scheduled for your application "
                f"to {job.title} at {company.name}."
            ),
            "email_intro": (
                "An interview has been scheduled for your job application."
            ),
            "template": "interview_scheduled",
        },
        "rescheduled": {
            "title": "Interview rescheduled",
            "subject": f"Interview rescheduled - {job.title}",
            "message": (
                f"Your interview for {job.title} at {company.name} "
                "has been rescheduled. Please check the updated details."
            ),
            "email_intro": (
                "Your interview has been rescheduled. "
                "Please review the updated details below."
            ),
            "template": "interview_rescheduled",
        },
        "cancelled": {
            "title": "Interview cancelled",
            "subject": f"Interview cancelled - {job.title}",
            "message": (
                f"Your interview for {job.title} at {company.name} "
                "has been cancelled."
            ),
            "email_intro": (
                "Your scheduled interview has been cancelled."
            ),
            "template": "interview_cancelled",
        },
        "completed": {
            "title": "Interview completed",
            "subject": f"Interview completed - {job.title}",
            "message": (
                f"Your interview for {job.title} at {company.name} "
                "has been marked as completed."
            ),
            "email_intro": (
                "Your interview has been marked as completed."
            ),
            "template": "interview_completed",
        },
        "outcome_updated": {
            "title": "Interview outcome updated",
            "subject": f"Interview outcome updated - {job.title}",
            "message": (
                f"The outcome of your interview for {job.title} "
                f"at {company.name} has been updated to "
                f"{interview.get_outcome_display()}."
            ),
            "email_intro": (
                "The outcome of your interview has been updated."
            ),
            "template": "interview_outcome_updated",
        },
    }

    details = event_details.get(event)

    if details is None:
        raise ValueError(f"Unsupported interview notification event: {event}")

    scheduled_at = timezone.localtime(interview.scheduled_at)
    formatted_date = scheduled_at.strftime("%B %d, %Y")
    formatted_time = scheduled_at.strftime("%I:%M %p")

    interview_details = (
        f"Position: {job.title}\n"
        f"Company: {company.name}\n"
        f"Interview type: {interview.get_interview_type_display()}\n"
        f"Date: {formatted_date}\n"
        f"Time: {formatted_time}\n"
        f"Duration: {interview.duration_minutes} minutes\n"
    )

    if interview.location:
        interview_details += f"Location: {interview.location}\n"

    if interview.meeting_url:
        interview_details += f"Meeting link: {interview.meeting_url}\n"

    if event == "outcome_updated":
        interview_details += (
            f"Outcome: {interview.get_outcome_display()}\n"
        )

    email_message = (
        f"Hello {applicant.first_name or 'there'},\n\n"
        f"{details['email_intro']}\n\n"
        f"{interview_details}\n"
        "Please log in to your HireHub account for more information.\n\n"
        "HireHub Recruitment Team"
    )

    notification = Notification.objects.create(
        user=applicant,
        title=details["title"],
        message=details["message"],
        notification_type=Notification.NotificationType.INTERVIEW,
        related_object_type="Interview",
        related_object_id=str(interview.id),
        action_url="/job-seeker/applications",
    )

    email_log = _send_notification_email(
        user=applicant,
        subject=details["subject"],
        message=email_message,
        template_name=details["template"],
    )

    return notification, email_log