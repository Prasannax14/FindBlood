from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import BloodRequest, RequestResponse
from .serializers import BloodRequestSerializer, RequestResponseSerializer
from notifications.models import Notification

class BloodRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = BloodRequestSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = BloodRequest.objects.exclude(status=BloodRequest.Status.CANCELLED)
        blood_group = self.request.query_params.get('blood_group')
        district = self.request.query_params.get('district')
        urgency = self.request.query_params.get('urgency')
        status_param = self.request.query_params.get('status')

        if blood_group:
            queryset = queryset.filter(blood_group__iexact=blood_group)
        if district:
            if district.isdigit():
                queryset = queryset.filter(district_id=district)
            else:
                queryset = queryset.filter(district__name__iexact=district)
        if urgency:
            queryset = queryset.filter(urgency__iexact=urgency)
        if status_param:
            queryset = queryset.filter(status__iexact=status_param)

        return queryset.order_by('-urgency', '-created_at')

    def perform_create(self, serializer):
        req = serializer.save(requester=self.request.user if self.request.user.is_authenticated else None)
        # Create notification for matching nearby donors
        if req.district:
            from donors.models import DonorProfile
            matching_donors = DonorProfile.objects.filter(
                district=req.district,
                blood_group=req.blood_group,
                availability_status=DonorProfile.Availability.AVAILABLE
            )
            for donor in matching_donors:
                Notification.objects.create(
                    user=donor.user,
                    title="🩸 Nearby Matching Blood Request",
                    message=f"A request for {req.blood_group} blood ({req.units_required} unit(s)) at {req.hospital_name}, {req.district.name} needs your help!",
                    notification_type=Notification.NotificationType.MATCH_FOUND,
                    link=f"/requests/{req.id}"
                )

class BloodRequestDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = BloodRequest.objects.all()
    serializer_class = BloodRequestSerializer
    permission_classes = [permissions.AllowAny]

    def patch(self, request, *args, **kwargs):
        req_obj = self.get_object()
        serializer = self.get_serializer(req_obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        updated_req = serializer.save()

        # If status changed, notify requester
        if 'status' in request.data and updated_req.requester:
            Notification.objects.create(
                user=updated_req.requester,
                title="🩸 Request Status Updated",
                message=f"Your blood request for {updated_req.patient_name} status has been updated to '{updated_req.get_status_display()}'.",
                notification_type=Notification.NotificationType.REQUEST_UPDATE,
                link=f"/requests/{updated_req.id}"
            )
        return Response(serializer.data)

class RequestResponseCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        blood_req = get_object_or_404(BloodRequest, pk=pk)
        response_type = request.data.get('response_type', RequestResponse.ResponseType.CAN_HELP)
        message = request.data.get('message', '')

        response_obj, created = RequestResponse.objects.update_or_create(
            blood_request=blood_req,
            donor=request.user,
            defaults={
                'response_type': response_type,
                'message': message
            }
        )

        if response_type == RequestResponse.ResponseType.CAN_HELP:
            blood_req.status = BloodRequest.Status.DONOR_CONTACTED
            blood_req.save()

            # Notify requester
            if blood_req.requester:
                donor_name = request.user.first_name or request.user.username
                Notification.objects.create(
                    user=blood_req.requester,
                    title="🎉 Donor Responded!",
                    message=f"Donor {donor_name} responded to your request for {blood_req.blood_group} blood at {blood_req.hospital_name}.",
                    notification_type=Notification.NotificationType.RESPONSE_RECEIVED,
                    link=f"/dashboard/seeker"
                )

        serializer = RequestResponseSerializer(response_obj)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

class MyRequestsView(generics.ListAPIView):
    serializer_class = BloodRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BloodRequest.objects.filter(requester=self.request.user).order_by('-created_at')
