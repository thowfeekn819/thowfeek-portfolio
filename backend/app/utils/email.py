import asyncio
import logging
import smtplib
from email.message import EmailMessage

from app.config import settings

logger = logging.getLogger(__name__)


def _send_sync(
    to_addr: str,
    subject: str,
    body: str,
    reply_to: str = "",
) -> None:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings.SMTP_FROM or settings.SMTP_USER
    msg["To"] = to_addr
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body)

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
        server.starttls()
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(msg)


async def send_contact_notification(
    name: str, sender_email: str, subject: str, message: str
) -> bool:
    """Send email notification if SMTP is configured. Returns True if sent, False otherwise."""
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        return False
    try:
        body = (
            f"New contact message from your portfolio:\n\n"
            f"Name: {name}\n"
            f"Email: {sender_email}\n"
            f"Subject: {subject}\n\n"
            f"Message:\n{message}\n"
        )
        await asyncio.to_thread(
            _send_sync,
            settings.CONTACT_NOTIFY_TO or settings.ADMIN_EMAIL,
            f"[Portfolio Contact] {subject}",
            body,
            sender_email,
        )
        return True
    except Exception as exc:
        logger.warning("SMTP notification failed (message still saved to DB): %s", exc)
        return False


async def send_reply_email(
    to_email: str, to_name: str, subject: str, body: str
) -> tuple[bool, str]:
    """Send a reply email to a contact message sender if SMTP is configured."""
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        return False, "SMTP is not configured on the server."
    try:
        formatted = f"Hi {to_name},\n\n{body}\n\nBest regards,\nThowfeek.N"
        await asyncio.to_thread(
            _send_sync,
            to_email,
            subject,
            formatted,
            settings.ADMIN_EMAIL,
        )
        return True, "Reply sent via email."
    except Exception as exc:
        logger.warning("SMTP reply failed: %s", exc)
        return False, f"SMTP send failed: {exc}"
