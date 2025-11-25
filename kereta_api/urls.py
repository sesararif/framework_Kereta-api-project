from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.authtoken.views import obtain_auth_token

# Custom admin site header
admin.site.site_header = "ASIA EXPRESS Admin Panel"
admin.site.site_title = "ASIA EXPRESS Backend"
admin.site.index_title = "Welcome to ASIA EXPRESS Dashboard"

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('tiket.urls')), 
    path('api/login/', obtain_auth_token, name='api_token_auth'), 
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)