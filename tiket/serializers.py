# tiket/serializers.py
from rest_framework import serializers
from .models import Kereta, Tiket

class KeretaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Kereta
        fields = '__all__'

class TiketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tiket
        fields = '__all__'