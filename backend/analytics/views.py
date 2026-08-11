from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.contrib.auth import get_user_model
from django.db.models import Count
from donors.models import DonorProfile
from requests.models import BloodRequest
from hospitals.models import HospitalProfile, BloodBankProfile

User = get_user_model()

class AdminAnalyticsView(APIView):
    permission_classes = [permissions.AllowAny]  # Allow viewing for demo/admin view

    def get(self, request):
        total_users = User.objects.count()
        donors_count = DonorProfile.objects.count()
        seekers_count = User.objects.filter(role=User.Role.SEEKER).count()
        hospitals_count = HospitalProfile.objects.count()
        bloodbanks_count = BloodBankProfile.objects.count()

        active_requests = BloodRequest.objects.exclude(status__in=[BloodRequest.Status.FULFILLED, BloodRequest.Status.CANCELLED]).count()
        emergency_requests = BloodRequest.objects.filter(urgency=BloodRequest.Urgency.EMERGENCY).exclude(status__in=[BloodRequest.Status.FULFILLED, BloodRequest.Status.CANCELLED]).count()
        fulfilled_requests = BloodRequest.objects.filter(status=BloodRequest.Status.FULFILLED).count()
        cancelled_requests = BloodRequest.objects.filter(status=BloodRequest.Status.CANCELLED).count()

        # Group by blood group
        bg_breakdown = dict(BloodRequest.objects.values_list('blood_group').annotate(count=Count('id')))

        # Requests by district
        req_district_qs = BloodRequest.objects.values('district__name').annotate(count=Count('id'))
        req_district_breakdown = {item['district__name'] or 'Unknown': item['count'] for item in req_district_qs}

        # Donors by district
        donor_district_qs = DonorProfile.objects.values('district__name').annotate(count=Count('id'))
        donor_district_breakdown = {item['district__name'] or 'Unknown': item['count'] for item in donor_district_qs}

        # Pending organization verifications
        pending_hospitals = HospitalProfile.objects.filter(verification_status='PENDING').count()
        pending_bloodbanks = BloodBankProfile.objects.filter(verification_status='PENDING').count()

        return Response({
            'overview': {
                'total_users': total_users,
                'total_donors': donors_count,
                'total_seekers': seekers_count,
                'total_hospitals': hospitals_count,
                'total_bloodbanks': bloodbanks_count,
            },
            'requests': {
                'active': active_requests,
                'emergency': emergency_requests,
                'fulfilled': fulfilled_requests,
                'cancelled': cancelled_requests,
                'total': active_requests + fulfilled_requests + cancelled_requests,
            },
            'breakdown': {
                'by_blood_group': bg_breakdown,
                'requests_by_district': req_district_breakdown,
                'donors_by_district': donor_district_breakdown,
            },
            'verifications': {
                'pending_hospitals': pending_hospitals,
                'pending_bloodbanks': pending_bloodbanks,
                'total_pending': pending_hospitals + pending_bloodbanks,
            }
        })
