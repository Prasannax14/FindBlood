from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import DonorProfile, DonationRecord
from .serializers import DonorProfileSerializer, DonationRecordSerializer

class DonorMeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            profile = request.user.donor_profile
            serializer = DonorProfileSerializer(profile)
            return Response(serializer.data)
        except DonorProfile.DoesNotExist:
            return Response({'error': 'Donor profile not found for this user.'}, status=status.HTTP_404_NOT_FOUND)

    def post(self, request):
        if hasattr(request.user, 'donor_profile'):
            return Response({'error': 'Donor profile already exists.'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = DonorProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def patch(self, request):
        try:
            profile = request.user.donor_profile
            serializer = DonorProfileSerializer(profile, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        except DonorProfile.DoesNotExist:
            return Response({'error': 'Donor profile not found.'}, status=status.HTTP_404_NOT_FOUND)

class DonorSearchView(generics.ListAPIView):
    serializer_class = DonorProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = DonorProfile.objects.filter(availability_status=DonorProfile.Availability.AVAILABLE)
        blood_group = self.request.query_params.get('blood_group')
        district = self.request.query_params.get('district')
        city = self.request.query_params.get('city')

        if blood_group:
            queryset = queryset.filter(blood_group__iexact=blood_group)
        if district:
            if district.isdigit():
                queryset = queryset.filter(district_id=district)
            else:
                queryset = queryset.filter(district__name__iexact=district)
        if city:
            if city.isdigit():
                queryset = queryset.filter(city_id=city)
            else:
                queryset = queryset.filter(city__name__iexact=city)

        return queryset.order_by('-total_donations')

class DonationRecordListCreateView(generics.ListCreateAPIView):
    serializer_class = DonationRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        try:
            return DonationRecord.objects.filter(donor=self.request.user.donor_profile)
        except DonorProfile.DoesNotExist:
            return DonationRecord.objects.none()

    def perform_create(self, serializer):
        profile = self.request.user.donor_profile
        serializer.save(donor=profile)
        profile.total_donations += 1
        profile.save()
