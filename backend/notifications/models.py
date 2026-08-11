from django.db import models
from django.conf import settings

class Notification(models.Model):
    class NotificationType(models.TextChoices):
        MATCH_FOUND = 'MATCH_FOUND', '🩸 Match Found'
        RESPONSE_RECEIVED = 'RESPONSE_RECEIVED', '🎉 Donor Responded'
        REQUEST_UPDATE = 'REQUEST_UPDATE', '📋 Request Update'
        EMERGENCY_ALERT = 'EMERGENCY_ALERT', '🚨 Emergency Alert'
        SYSTEM_NOTICE = 'SYSTEM_NOTICE', '🔔 System Notice'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=NotificationType.choices, default=NotificationType.SYSTEM_NOTICE)
    link = models.CharField(max_length=255, blank=True, null=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.title}"
