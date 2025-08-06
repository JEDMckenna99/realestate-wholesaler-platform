from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
from django.http import FileResponse
from django.views.decorators.cache import cache_control
import os

@cache_control(max_age=60*60*24)  # Cache for 24 hours
def serve_manifest(request):
    manifest_path = os.path.join(settings.BASE_DIR, 'staticfiles', 'manifest.json')
    if os.path.exists(manifest_path):
        return FileResponse(open(manifest_path, 'rb'), content_type='application/json')
    else:
        from django.http import JsonResponse
        # Return a minimal manifest if file doesn't exist
        return JsonResponse({
            "short_name": "REI Platform",
            "name": "Real Estate Investments Platform",
            "start_url": "/",
            "display": "standalone",
            "theme_color": "#D4AF37",
            "background_color": "#FFFFFF"
        })

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/listings/', include('listings.urls')),
    path('api/notifications/', include('notifications.urls')),
    # Serve manifest.json
    path('manifest.json', serve_manifest, name='manifest'),
    # Serve React frontend
    path('', TemplateView.as_view(template_name='index.html'), name='home'),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)