"""
Simple email service wrapper.

Usa configuración SMTP desde app.core.config.Settings.
En desarrollo, si SMTP_HOST no está configurado, solo hace log
para no romper el flujo.
"""

from typing import List, Optional
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.core.config import settings


class EmailService:
  """
  Servicio de envío de emails sencillo.

  Pensado para notificaciones del sistema (no marketing masivo).
  """

  def __init__(self) -> None:
      self.host = settings.SMTP_HOST
      self.port = settings.SMTP_PORT
      self.user = settings.SMTP_USER
      self.password = settings.SMTP_PASSWORD
      self.from_email = settings.EMAILS_FROM_EMAIL
      self.from_name = settings.EMAILS_FROM_NAME

  @property
  def is_configured(self) -> bool:
      """Indica si el SMTP está configurado de forma mínimamente válida."""
      return bool(self.host and self.user and self.password)

  def _build_message(
      self,
      subject: str,
      to_email: str,
      html_body: str,
      text_body: Optional[str] = None,
  ) -> MIMEMultipart:
      msg = MIMEMultipart("alternative")
      msg["Subject"] = subject
      msg["From"] = f"{self.from_name} <{self.from_email}>"
      msg["To"] = to_email

      text_part = MIMEText(text_body or html_body, "plain", "utf-8")
      html_part = MIMEText(html_body, "html", "utf-8")

      msg.attach(text_part)
      msg.attach(html_part)
      return msg

  def send_email(
      self,
      subject: str,
      to_emails: List[str],
      html_body: str,
      text_body: Optional[str] = None,
  ) -> bool:
      """
      Enviar un email sencillo.

      Retorna True si se ha enviado correctamente, False si ha fallado.
      En modo no configurado, devuelve True tras hacer log para no bloquear la app.
      """
      if not to_emails:
          return False

      # Si no está configurado el SMTP, solo logear y salir
      if not self.is_configured:
          print(
              f"[EmailService] SMTP no configurado. "
              f"Simulando envío de email a {to_emails} con asunto '{subject}'."
          )
          return True

      try:
          with smtplib.SMTP(self.host, self.port) as server:
              server.starttls()
              server.login(self.user, self.password)

              for recipient in to_emails:
                  msg = self._build_message(subject, recipient, html_body, text_body)
                  server.sendmail(self.from_email, recipient, msg.as_string())

          return True
      except Exception as e:
          # Loggear pero no romper la request principal
          print(f"[EmailService] Error enviando email: {e}")
          return False


email_service = EmailService()


