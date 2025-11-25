# tiket/views.py
from rest_framework import generics
from .models import Kereta, Tiket
from .serializers import KeretaSerializer, TiketSerializer
from datetime import date, timedelta
import random
from rest_framework.decorators import api_view
from rest_framework.response import Response
class KeretaDetailView(generics.RetrieveAPIView): # Tambahkan ini
    queryset = Kereta.objects.all()
    serializer_class = KeretaSerializer
@api_view(['GET'])
def kereta_with_fresh_dates(request):
    kereta_data = Kereta.objects.all()
    
    # Generate fresh dates for each train
    results = []
    for kereta in kereta_data:
        days_to_add = random.randint(0, 14)  # Within 2 weeks
        fresh_date = date.today() + timedelta(days=days_to_add)
        
        results.append({
            'id': kereta.id,
            'nama_kereta': kereta.nama_kereta,
            'asal': kereta.asal,
            'tujuan': kereta.tujuan,
            'tanggal': fresh_date,  # 🆕 Fresh date
            'jam_berangkat': kereta.jam_berangkat,
            'jam_tiba': kereta.jam_tiba,
            'kelas': kereta.kelas,
            'harga': kereta.harga
        })
    
    return Response(results)

class KeretaListView(generics.ListAPIView):
    queryset = Kereta.objects.all()
    serializer_class = KeretaSerializer

class TiketListCreateView(generics.ListCreateAPIView):
    queryset = Tiket.objects.all()
    serializer_class = TiketSerializer

class TiketDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Tiket.objects.all()
    serializer_class = TiketSerializer