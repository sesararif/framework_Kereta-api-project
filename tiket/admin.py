from django.contrib import admin
from .models import Kereta, Tiket

@admin.register(Kereta)
class KeretaAdmin(admin.ModelAdmin):
    list_display = ['nama_kereta', 'asal', 'tujuan', 'tanggal', 'kelas', 'harga', 'jam_berangkat', 'jam_tiba']
    list_filter = ['kelas', 'tanggal', 'asal', 'tujuan']
    search_fields = ['nama_kereta', 'asal', 'tujuan']
    ordering = ['tanggal', 'jam_berangkat']
    
    fieldsets = (
        ('Informasi Kereta', {
            'fields': ('nama_kereta', 'asal', 'tujuan')
        }),
        ('Jadwal', {
            'fields': ('tanggal', 'jam_berangkat', 'jam_tiba')
        }),
        ('Kelas & Harga', {
            'fields': ('kelas', 'harga')
        }),
    )

@admin.register(Tiket)
class TiketAdmin(admin.ModelAdmin):
    list_display = ['nama_penumpang', 'nik', 'kereta', 'jumlah', 'total_harga', 'created_at']
    list_filter = ['created_at', 'kereta__kelas']
    search_fields = ['nama_penumpang', 'nik']
    readonly_fields = ['total_harga', 'created_at']
    
    fieldsets = (
        ('Data Penumpang', {
            'fields': ('nama_penumpang', 'nik', 'no_telp')
        }),
        ('Detail Pemesanan', {
            'fields': ('kereta', 'jumlah', 'total_harga')
        }),
        ('Informasi', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )