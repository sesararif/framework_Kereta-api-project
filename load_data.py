import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kereta_api.settings')
django.setup()

from tiket.models import Kereta

# Data 10 Kereta sesuai yang Anda berikan
data_kereta = [
    {
        "nama_kereta": "Argo Semarang",
        "asal": "JAKARTA",
        "tujuan": "SEMARANG",
        "tanggal": "2023-12-15",
        "jam_berangkat": "06:00",
        "jam_tiba": "12:00",
        "kelas": "Ekonomi",
        "harga": 350000
    },
    {
        "nama_kereta": "Taksaka",
        "asal": "YOGYAKARTA",
        "tujuan": "BANDUNG",
        "tanggal": "2023-12-15",
        "jam_berangkat": "07:30",
        "jam_tiba": "15:45",
        "kelas": "Bisnis",
        "harga": 750000
    },
    {
        "nama_kereta": "Brayut",
        "asal": "SURABAYA",
        "tujuan": "JAKARTA",
        "tanggal": "2023-12-16",
        "jam_berangkat": "08:00",
        "jam_tiba": "15:30",
        "kelas": "Premium",
        "harga": 950000
    },
    {
        "nama_kereta": "Pasundan",
        "asal": "BANDUNG",
        "tujuan": "JAKARTA",
        "tanggal": "2023-12-15",
        "jam_berangkat": "09:00",
        "jam_tiba": "13:00",
        "kelas": "Ekonomi",
        "harga": 300000
    },
    {
        "nama_kereta": "Sindoro",
        "asal": "SEMARANG",
        "tujuan": "YOGYAKARTA",
        "tanggal": "2023-12-17",
        "jam_berangkat": "10:15",
        "jam_tiba": "14:00",
        "kelas": "Bisnis",
        "harga": 600000
    },
    {
        "nama_kereta": "Anjasmbara",
        "asal": "SURABAYA",
        "tujuan": "SEMARANG",
        "tanggal": "2023-12-16",
        "jam_berangkat": "13:00",
        "jam_tiba": "20:00",
        "kelas": "Premium",
        "harga": 900000
    },
    {
        "nama_kereta": "Purwoanto",
        "asal": "JAKARTA",
        "tujuan": "YOGYAKARTA",
        "tanggal": "2023-12-15",
        "jam_berangkat": "14:00",
        "jam_tiba": "20:00",
        "kelas": "Ekonomi",
        "harga": 400000
    },
    {
        "nama_kereta": "Sancaka",
        "asal": "BANDUNG",
        "tujuan": "SURABAYA",
        "tanggal": "2023-12-18",
        "jam_berangkat": "15:30",
        "jam_tiba": "23:00",
        "kelas": "Bisnis",
        "harga": 850000
    },
    {
        "nama_kereta": "Bima",
        "asal": "SURABAYA",
        "tujuan": "BALIKPAPAN",
        "tanggal": "2023-12-17",
        "jam_berangkat": "16:00",
        "jam_tiba": "22:00",
        "kelas": "Premium",
        "harga": 1200000
    },
    {
        "nama_kereta": "Singasari",
        "asal": "MALANG",
        "tujuan": "SURABAYA",
        "tanggal": "2023-12-16",
        "jam_berangkat": "17:00",
        "jam_tiba": "19:30",
        "kelas": "Ekonomi",
        "harga": 250000
    }
]

def load_data():
    # Hapus data yang sudah ada (hanya untuk pengembangan)
    Kereta.objects.all().delete()

    # Masukkan data baru
    for data in data_kereta:
        Kereta.objects.create(**data)
    print("✅ Data kereta berhasil dimuat!")

if __name__ == "__main__":
    load_data()