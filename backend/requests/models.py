from django.db import models
from django.conf import settings
from locations.models import District, City
from donors.models import BloodGroup

class BloodRequest(models.Model):
    class Urgency(models.TextChoices):
        NORMAL = 'NORMAL', 'Normal'
        URGENT = 'URGENT', 'Urgent'
        EMERGENCY = 'EMERGENCY', '🆘 Emergency'

    class Status(models.TextChoices):
        SEARCHING = 'SEARCHING', 'Searching'
        DONOR_CONTACTED = 'DONOR_CONTACTED', 'Donor Contacted'
        DONOR_CONFIRMED = 'DONOR_CONFIRMED', 'Donor Confirmed'
        FULFILLED = 'FULFILLED', 'Fulfilled'
        CANCELLED = 'CANCELLED', 'Cancelled'

    requester = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='blood_requests')
    patient_name = models.CharField(max_length=150)
    blood_group = models.CharField(max_length=5, choices=BloodGroup.choices)
    units_required = models.PositiveIntegerField(default=1)
    hospital_name = models.CharField(max_length=200)
    district = models.ForeignKey(District, on_delete=models.SET_NULL, null=True, related_name='blood_requests')
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='blood_requests')
    area = models.CharField(max_length=100, blank=True, null=True)
    required_date = models.DateField()
    urgency = models.CharField(max_length=20, choices=Urgency.choices, default=Urgency.NORMAL)
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.SEARCHING)
    contact_phone = models.CharField(max_length=20, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-urgency', '-created_at']

    def __str__(self):
        return f"[{self.get_urgency_display()}] {self.patient_name} - {self.blood_group} ({self.units_required} units) in {self.district}"

class RequestResponse(models.Model):
    class ResponseType(models.TextChoices):
        CAN_HELP = 'CAN_HELP', 'I Can Help'
        NOT_AVAILABLE = 'NOT_AVAILABLE', 'Not Available'

    blood_request = models.ForeignKey(BloodRequest, on_delete=models.CASCADE, related_name='responses')
    donor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='request_responses')
    response_type = models.CharField(max_length=20, choices=ResponseType.choices, default=ResponseType.CAN_HELP)
    message = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('blood_request', 'donor')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.donor.username} -> Request #{self.blood_request.id} ({self.get_response_type_display()})"
