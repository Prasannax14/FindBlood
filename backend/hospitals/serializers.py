from rest_framework import serializers
from .models import HospitalProfile, BloodBankProfile, BloodInventory

class BloodInventorySerializer(serializers.ModelSerializer):
    last_updated_human = serializers.SerializerMethodField()

    class Meta:
        model = BloodInventory
        fields = ['id', 'hospital', 'blood_bank', 'blood_group', 'units_available', 'status', 'last_updated', 'last_updated_human']
        read_only_fields = ['id', 'last_updated']

    def get_last_updated_human(self, obj):
        from django.utils import timezone
        now = timezone.now()
        diff = now - obj.last_updated
        minutes = int(diff.total_seconds() / 60)
        if minutes < 1:
            return "Just now"
        elif minutes < 60:
            return f"{minutes} min{'s' if minutes > 1 else ''} ago"
        hours = int(minutes / 60)
        if hours < 24:
            return f"{hours} hour{'s' if hours > 1 else ''} ago"
        days = int(hours / 24)
        return f"{days} day{'s' if days > 1 else ''} ago"

class HospitalProfileSerializer(serializers.ModelSerializer):
    district_name = serializers.CharField(source='district.name', read_only=True, default='')
    city_name = serializers.CharField(source='city.name', read_only=True, default='')
    inventory = BloodInventorySerializer(many=True, read_only=True)

    class Meta:
        model = HospitalProfile
        fields = [
            'id', 'user', 'name', 'license_number', 'address',
            'district', 'district_name', 'city', 'city_name',
            'phone', 'email', 'emergency_helpline', 'verification_status',
            'inventory', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

class BloodBankProfileSerializer(serializers.ModelSerializer):
    district_name = serializers.CharField(source='district.name', read_only=True, default='')
    city_name = serializers.CharField(source='city.name', read_only=True, default='')
    inventory = BloodInventorySerializer(many=True, read_only=True)

    class Meta:
        model = BloodBankProfile
        fields = [
            'id', 'user', 'name', 'license_number', 'address',
            'district', 'district_name', 'city', 'city_name',
            'phone', 'email', 'emergency_helpline', 'verification_status',
            'inventory', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']
