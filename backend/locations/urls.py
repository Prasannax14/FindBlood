from django.urls import path
from .views import DistrictListView, CityListView, LocationHierarchyView

urlpatterns = [
    path('districts/', DistrictListView.as_view(), name='district-list'),
    path('cities/', CityListView.as_view(), name='city-list'),
    path('hierarchy/', LocationHierarchyView.as_view(), name='location-hierarchy'),
]
