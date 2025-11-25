from django.urls import path
from .views import KeretaListView, TiketListCreateView, TiketDetailView, KeretaDetailView
from .views import kereta_with_fresh_dates

urlpatterns = [
    path('kereta/', KeretaListView.as_view()),
    path('tiket/', TiketListCreateView.as_view()),
    path('tiket/<int:pk>/', TiketDetailView.as_view()),  # For edit & delete
     path('kereta-fresh/', kereta_with_fresh_dates),
     path('kereta/<int:pk>/', KeretaDetailView.as_view()), 
]