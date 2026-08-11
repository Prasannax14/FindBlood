from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import HospitalProfile, BloodBankProfile, BloodInventory
from .serializers import HospitalProfileSerializer, BloodBankProfileSerializer, BloodInventorySerializer

class OrganizationMeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if hasattr(request.user, 'hospital_profile'):
            serializer = HospitalProfileSerializer(request.user.hospital_profile)
            return Response({'type': 'hospital', 'profile': serializer.data})
        elif hasattr(request.user, 'bloodbank_profile'):
            serializer = BloodBankProfileSerializer(request.user.bloodbank_profile)
            return Response({'type': 'blood_bank', 'profile': serializer.data})
        return Response({'error': 'No hospital or blood bank profile associated with this user.'}, status=status.HTTP_404_NOT_FOUND)

class HospitalSearchView(generics.ListAPIView):
    serializer_class = HospitalProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = HospitalProfile.objects.all()
        district = self.request.query_params.get('district')
        if district:
            if district.isdigit():
                queryset = queryset.filter(district_id=district)
            else:
                queryset = queryset.filter(district__name__iexact=district)
        return queryset

class BloodBankSearchView(generics.ListAPIView):
    serializer_class = BloodBankProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = BloodBankProfile.objects.all()
        district = self.request.query_params.get('district')
        blood_group = self.request.query_params.get('blood_group')

        if district:
            if district.isdigit():
                queryset = queryset.filter(district_id=district)
            else:
                queryset = queryset.filter(district__name__iexact=district)

        if blood_group:
            queryset = queryset.filter(inventory__blood_group__iexact=blood_group, inventory__units_available__gt=0).distinct()

        return queryset

class InventoryBatchUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        hospital_prof = getattr(request.user, 'hospital_profile', None)
        bloodbank_prof = getattr(request.user, 'bloodbank_profile', None)

        if not hospital_prof and not bloodbank_prof:
            return Response({'error': 'User must be a hospital or blood bank.'}, status=status.HTTP_403_FORBIDDEN)

        items = request.data.get('inventory', [])
        updated_records = []
        for item in items:
            blood_group = item.get('blood_group')
            units = item.get('units_available', 0)
            status_val = item.get('status', 'AVAILABLE')

            if hospital_prof:
                inv_obj, _ = BloodInventory.objects.update_or_create(
                    hospital=hospital_prof,
                    blood_group=blood_group,
                    defaults={'units_available': units, 'status': status_val}
                )
            else:
                inv_obj, _ = BloodInventory.objects.update_or_create(
                    blood_bank=bloodbank_prof,
                    blood_group=blood_group,
                    defaults={'units_available': units, 'status': status_val}
                )
            updated_records.append(inv_obj)

        serializer = BloodInventorySerializer(updated_records, many=True)
        return Response(serializer.data)
