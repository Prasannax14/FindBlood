from rest_framework import serializers
from .models import DonorProfile, DonationRecord
from locations.serializers import DistrictSerializer, CitySerializer

class DonationRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = DonationRecord
        fields = ['id', 'donor', 'hospital_name', 'donation_date', 'units_donated', 'notes', 'created_at']
        read_only_fields = ['id', 'created_at']

class DonorProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    full_name = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()
    district_name = serializers.CharField(source='district.name', read_only=True, default='')
    city_name = serializers.CharField(source='city.name', read_only=True, default='')
    availability_display = serializers.CharField(source='get_availability_status_display', read_only=True)

    class Meta:
        model = DonorProfile
        fields = [
            'id', 'user', 'username', 'full_name', 'display_name', 'blood_group',
            'district', 'district_name', 'city', 'city_name', 'area',
            'availability_status', 'availability_display', 'contact_preference',
            'last_donation_date', 'total_donations', 'verification_status',
            'bio', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_full_name(self, obj):
        name = obj.user.get_full_name()
        return name if name else obj.user.username

    def get_display_name(self, obj):
        # Privacy masking: show First name + Last initial or Donor ID
        first = obj.user.first_name or "Donor"
        last_initial = f" {obj.user.last_name[0]}." if obj.user.last_name else ""
        return f"{first}{last_initial}"
