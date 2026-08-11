from rest_framework import serializers
from .models import Country, State, District, City

class CitySerializer(serializers.ModelSerializer):
    district_name = serializers.CharField(source='district.name', read_only=True)

    class Meta:
        model = City
        fields = ['id', 'district', 'district_name', 'name', 'area_name', 'pincode']

class DistrictSerializer(serializers.ModelSerializer):
    cities = CitySerializer(many=True, read_only=True)
    state_name = serializers.CharField(source='state.name', read_only=True)

    class Meta:
        model = District
        fields = ['id', 'state', 'state_name', 'name', 'code', 'cities']

class StateSerializer(serializers.ModelSerializer):
    districts = DistrictSerializer(many=True, read_only=True)

    class Meta:
        model = State
        fields = ['id', 'country', 'name', 'code', 'districts']

class CountrySerializer(serializers.ModelSerializer):
    states = StateSerializer(many=True, read_only=True)

    class Meta:
        model = Country
        fields = ['id', 'name', 'code', 'states']
