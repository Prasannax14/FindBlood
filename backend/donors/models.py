from django.db import models
from django.conf import settings
from locations.models import District, City

class BloodGroup(models.TextChoices):
    A_POSITIVE = 'A+', 'A+'
    A_NEGATIVE = 'A-', 'A-'
    B_POSITIVE = 'B+', 'B+'
    B_NEGATIVE = 'B-', 'B-'
    AB_POSITIVE = 'AB+', 'AB+'
    AB_NEGATIVE = 'AB-', 'AB-'
    O_POSITIVE = 'O+', 'O+'
    O_NEGATIVE = 'O-', 'O-'

class DonorProfile(models.Model):
    class Availability(models.TextChoices):
        AVAILABLE = 'AVAILABLE', '🟢 Available'
        TEMPORARILY_UNAVAILABLE = 'TEMPORARILY_UNAVAILABLE', '🟡 Temporarily Unavailable'
        UNAVAILABLE = 'UNAVAILABLE', '⚪ Not Available'

    class VerificationStatus(models.TextChoices):
        VERIFIED = 'VERIFIED', 'Verified'
        PENDING = 'PENDING', 'Pending'
        UNVERIFIED = 'UNVERIFIED', 'Unverified'

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='donor_profile')
    blood_group = models.CharField(max_length=5, choices=BloodGroup.choices)
    district = models.ForeignKey(District, on_delete=models.SET_NULL, null=True, related_name='donors')
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='donors')
    area = models.CharField(max_length=100, blank=True, null=True)
    availability_status = models.CharField(max_length=35, choices=Availability.choices, default=Availability.AVAILABLE)
    contact_preference = models.CharField(max_length=30, default='IN_APP')
    last_donation_date = models.DateField(null=True, blank=True)
    total_donations = models.PositiveIntegerField(default=0)
    verification_status = models.CharField(max_length=20, choices=VerificationStatus.choices, default=VerificationStatus.VERIFIED)
    bio = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} ({self.blood_group}) - {self.district}"

class DonationRecord(models.Model):
    donor = models.ForeignKey(DonorProfile, on_delete=models.CASCADE, related_name='donation_records')
    hospital_name = models.CharField(max_length=200)
    donation_date = models.DateField()
    units_donated = models.PositiveIntegerField(default=1)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-donation_date']

    def __str__(self):
        return f"{self.donor.user.username} - {self.hospital_name} on {self.donation_date}"
