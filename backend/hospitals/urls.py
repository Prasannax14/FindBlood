from django.urls import path
from .views import OrganizationMeView, HospitalSearchView, BloodBankSearchView, InventoryBatchUpdateView

urlpatterns = [
    path('me/', OrganizationMeView.as_view(), name='organization-me'),
    path('search/', HospitalSearchView.as_view(), name='hospital-search'),
    path('blood-banks/', BloodBankSearchView.as_view(), name='bloodbank-search'),
    path('inventory/batch-update/', InventoryBatchUpdateView.as_view(), name='inventory-batch-update'),
]
