# tiket/models.py
from django.db import models
from datetime import date, timedelta
import random

class Kereta(models.Model):
    nama_kereta = models.CharField(max_length=100)
    asal = models.CharField(max_length=50)
    tujuan = models.CharField(max_length=50)
    tanggal = models.DateField()
    jam_berangkat = models.TimeField()
    jam_tiba = models.TimeField()
    kelas = models.CharField(max_length=20, choices=[
        ('Ekonomi', 'Ekonomi'),
        ('Bisnis', 'Bisnis'),
        ('Premium', 'Premium')
    ])
    harga = models.IntegerField()

     # 🆕 Tanggal akan auto-generate berdasarkan hari ini + random days
    def save(self, *args, **kwargs):
        if not self.id:  # Only for new objects
            # Generate random date between today and next 30 days
            days_to_add = random.randint(0, 30)
            self.tanggal = date.today() + timedelta(days=days_to_add)
        super().save(*args, **kwargs)

    
    def __str__(self):
        return f"{self.nama_kereta} ({self.asal} → {self.tujuan})"

class Tiket(models.Model):
    nama_penumpang = models.CharField(max_length=100)
    nik = models.CharField(max_length=16)
    no_telp = models.CharField(max_length=15)
    jumlah = models.IntegerField()
    total_harga = models.IntegerField()
    kereta = models.ForeignKey(Kereta, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nama_penumpang} - Tiket {self.kereta.nama_kereta}"