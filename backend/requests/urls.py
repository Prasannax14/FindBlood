from django.urls import path
from .views import BloodRequestListCreateView, BloodRequestDetailView, RequestResponseCreateView, MyRequestsView

urlpatterns = [
    path('', BloodRequestListCreateView.as_view(), name='request-list-create'),
    path('my/', MyRequestsView.as_view(), name='my-requests'),
    path('<int:pk>/', BloodRequestDetailView.as_view(), name='request-detail'),
    path('<int:pk>/respond/', RequestResponseCreateView.as_view(), name='request-respond'),
]
