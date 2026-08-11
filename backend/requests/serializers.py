from rest_framework import serializers
from .models import BloodRequest, RequestResponse
from accounts.serializers import UserSerializer

class RequestResponseSerializer(serializers.ModelSerializer):
    donor_name = serializers.SerializerMethodField()
    donor_blood_group = serializers.SerializerMethodField()

    class Meta:
        model = RequestResponse
        fields = ['id', 'blood_request', 'donor', 'donor_name', 'donor_blood_group', 'response_type', 'message', 'created_at']
        read_only_fields = ['id', 'donor', 'created_at']

    def get_donor_name(self, obj):
        first = obj.donor.first_name or "Donor"
        last_initial = f" {obj.donor.last_name[0]}." if obj.donor.last_name else ""
        return f"{first}{last_initial}"

    def get_donor_blood_group(self, obj):
        if hasattr(obj.donor, 'donor_profile'):
            return obj.donor.donor_profile.blood_group
        return 'Unknown'

class BloodRequestSerializer(serializers.ModelSerializer):
    requester_name = serializers.CharField(source='requester.get_full_name', read_only=True)
    district_name = serializers.CharField(source='district.name', read_only=True, default='')
    city_name = serializers.CharField(source='city.name', read_only=True, default='')
    urgency_display = serializers.CharField(source='get_urgency_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    responses = RequestResponseSerializer(many=True, read_only=True)
    response_count = serializers.IntegerField(source='responses.count', read_only=True)

    class Meta:
        model = BloodRequest
        fields = [
            'id', 'requester', 'requester_name', 'patient_name', 'blood_group',
            'units_required', 'hospital_name', 'district', 'district_name',
            'city', 'city_name', 'area', 'required_date', 'urgency', 'urgency_display',
            'status', 'status_display', 'contact_phone', 'notes', 'responses',
            'response_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'requester', 'created_at', 'updated_at']
