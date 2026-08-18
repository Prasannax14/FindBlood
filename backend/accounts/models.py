from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    class Role(models.TextChoices):
        DONOR = 'DONOR', 'Blood Donor'
        SEEKER = 'SEEKER', 'Blood Seeker'
        HOSPITAL = 'HOSPITAL', 'Hospital'
        BLOOD_BANK = 'BLOOD_BANK', 'Blood Bank'
        ADMIN = 'ADMIN', 'Administrator'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.DONOR
    )
    phone_number = models.CharField(max_length=30, blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
