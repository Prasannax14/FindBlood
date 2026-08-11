from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import District, City, State
from .serializers import DistrictSerializer, CitySerializer, StateSerializer

class DistrictListView(generics.ListAPIView):
    serializer_class = DistrictSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        state_name = self.request.query_params.get('state', 'Tamil Nadu')
        return District.objects.filter(state__name__iexact=state_name).order_by('name')

class CityListView(generics.ListAPIView):
    serializer_class = CitySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = City.objects.all()
        district_id = self.request.query_params.get('district_id')
        district_name = self.request.query_params.get('district_name')
        if district_id:
            queryset = queryset.filter(district_id=district_id)
        elif district_name:
            queryset = queryset.filter(district__name__iexact=district_name)
        return queryset.order_by('name')

class LocationHierarchyView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        states = State.objects.prefetch_related('districts__cities').all()
        serializer = StateSerializer(states, many=True)
        return Response(serializer.data)
