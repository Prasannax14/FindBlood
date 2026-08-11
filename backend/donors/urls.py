from django.urls import path
from .views import DonorMeView, DonorSearchView, DonationRecordListCreateView

urlpatterns = [
    path('me/', DonorMeView.as_view(), name='donor-me'),
    path('search/', DonorSearchView.as_view(), name='donor-search'),
    path('records/', DonationRecordListCreateView.as_view(), name='donor-records'),
]
