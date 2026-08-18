from django.db import models
from django.conf import settings
from locations.models import District, City
from donors.models import BloodGroup

class VerificationStatus(models.TextChoices):
    VERIFIED = 'VERIFIED', 'Verified'
    PENDING = 'PENDING', 'Pending Verification'
    REJECTED = 'REJECTED', 'Rejected'

class HospitalProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='hospital_profile')
    name = models.CharField(max_length=200)
    license_number = models.CharField(max_length=50, blank=True, null=True)
    address = models.TextField()
    district = models.ForeignKey(District, on_delete=models.SET_NULL, null=True, related_name='hospitals')
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='hospitals')
    phone = models.CharField(max_length=50)
    email = models.EmailField(blank=True, null=True)
    emergency_helpline = models.CharField(max_length=50, blank=True, null=True)
    verification_status = models.CharField(max_length=20, choices=VerificationStatus.choices, default=VerificationStatus.VERIFIED)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.district})"

class BloodBankProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bloodbank_profile')
    name = models.CharField(max_length=200)
    license_number = models.CharField(max_length=50, blank=True, null=True)
    address = models.TextField()
    district = models.ForeignKey(District, on_delete=models.SET_NULL, null=True, related_name='blood_banks')
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='blood_banks')
    phone = models.CharField(max_length=50)
    email = models.EmailField(blank=True, null=True)
    emergency_helpline = models.CharField(max_length=50, blank=True, null=True)
    verification_status = models.CharField(max_length=20, choices=VerificationStatus.choices, default=VerificationStatus.VERIFIED)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.district})"

class BloodInventory(models.Model):
    class InventoryStatus(models.TextChoices):
        AVAILABLE = 'AVAILABLE', 'Available'
        CRITICAL = 'CRITICAL', 'Critical Low'
        OUT_OF_STOCK = 'OUT_OF_STOCK', 'Out of Stock'

    hospital = models.ForeignKey(HospitalProfile, on_delete=models.CASCADE, null=True, blank=True, related_name='inventory')
    blood_bank = models.ForeignKey(BloodBankProfile, on_delete=models.CASCADE, null=True, blank=True, related_name='inventory')
    blood_group = models.CharField(max_length=5, choices=BloodGroup.choices)
    units_available = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=InventoryStatus.choices, default=InventoryStatus.AVAILABLE)
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Blood inventories'
        ordering = ['blood_group']

    def __str__(self):
        org = self.hospital.name if self.hospital else (self.blood_bank.name if self.blood_bank else "Unknown Org")
        return f"{org} - {self.blood_group}: {self.units_available} units"
