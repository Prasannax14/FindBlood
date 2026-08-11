from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from .engine import MatchingEngine

class MatchingView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        blood_group = request.query_params.get('blood_group')
        if not blood_group:
            return Response({'error': 'blood_group query parameter is required.'}, status=status.HTTP_400_BAD_REQUEST)

        district_id = request.query_params.get('district_id')
        district_name = request.query_params.get('district_name')
        city_id = request.query_params.get('city_id')
        urgency = request.query_params.get('urgency', 'NORMAL')

        donors = MatchingEngine.match_donors(
            requested_group=blood_group,
            district_id=district_id,
            district_name=district_name,
            city_id=city_id,
            urgency=urgency
        )

        blood_banks = MatchingEngine.match_blood_banks(
            requested_group=blood_group,
            district_id=district_id,
            district_name=district_name
        )

        return Response({
            'requested_blood_group': blood_group,
            'donor_matches': donors,
            'blood_bank_matches': blood_banks,
            'total_donors_found': len(donors),
            'total_blood_banks_found': len(blood_banks)
        })
