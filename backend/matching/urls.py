from django.urls import path
from .views import MatchingView

urlpatterns = [
    path('', MatchingView.as_view(), name='matching-engine'),
]
