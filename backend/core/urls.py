from django.contrib import admin
from django.urls import path, include, re_path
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
            "short_name": "REI Central",
            "name": "REI Central - Real Estate Investments Central",
            "start_url": "/",
            "display": "standalone",
            "theme_color": "#D4AF37",
            "background_color": "#1A1A1A"
        })

@cache_control(max_age=60*60*24)  # Cache for 24 hours
def serve_placeholder_house(request):
    placeholder_path = os.path.join(settings.BASE_DIR, 'staticfiles', 'placeholder-house.svg')
    if os.path.exists(placeholder_path):
        return FileResponse(open(placeholder_path, 'rb'), content_type='image/svg+xml')
    else:
        from django.http import HttpResponse
        # Return a simple SVG if file doesn't exist
        svg_content = '''<svg width="400" height="300" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" fill="#F4E4BC"/>
  <rect x="50" y="120" width="300" height="150" fill="#FFFFFF" stroke="#D4AF37" stroke-width="2"/>
  <polygon points="50,120 200,50 350,120" fill="#1A1A1A"/>
  <rect x="80" y="150" width="60" height="80" fill="#D4AF37"/>
  <rect x="90" y="160" width="15" height="15" fill="#1A1A1A"/>
  <rect x="115" y="160" width="15" height="15" fill="#1A1A1A"/>
  <rect x="90" y="185" width="15" height="15" fill="#1A1A1A"/>
  <rect x="115" y="185" width="15" height="15" fill="#1A1A1A"/>
  <rect x="280" y="180" width="50" height="70" fill="#2D2D2D"/>
  <rect x="290" y="190" width="12" height="12" fill="#F4E4BC"/>
  <rect x="308" y="190" width="12" height="12" fill="#F4E4BC"/>
  <rect x="290" y="208" width="12" height="12" fill="#F4E4BC"/>
  <rect x="308" y="208" width="12" height="12" fill="#F4E4BC"/>
  <rect x="290" y="226" width="12" height="12" fill="#F4E4BC"/>
  <rect x="308" y="226" width="12" height="12" fill="#F4E4BC"/>
  <text x="200" y="280" text-anchor="middle" fill="#1A1A1A" font-family="serif" font-size="16" font-weight="bold">REI Property</text>
</svg>'''
        return HttpResponse(svg_content, content_type='image/svg+xml')

@cache_control(max_age=60*60*24)  # Cache for 24 hours
def serve_logo(request):
    logo_path = os.path.join(settings.BASE_DIR, 'staticfiles', 'logo-rei-central.svg')
    if os.path.exists(logo_path):
        return FileResponse(open(logo_path, 'rb'), content_type='image/svg+xml')
    else:
        from django.http import HttpResponse
        # Return REI Central logo SVG if file doesn't exist
        svg_content = '''<svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="95" stroke="#D4AF37" stroke-width="10" fill="#1A1A1A"/>
  <g transform="translate(100, 40)">
    <path d="M-15 0 L0 -12 L15 0 Z" fill="#D4AF37"/>
    <rect x="-12" y="0" width="24" height="16" fill="#D4AF37"/>
    <rect x="-8" y="4" width="4" height="4" fill="#1A1A1A"/>
    <rect x="4" y="4" width="4" height="4" fill="#1A1A1A"/>
    <rect x="-8" y="10" width="4" height="4" fill="#1A1A1A"/>
    <rect x="4" y="10" width="4" height="4" fill="#1A1A1A"/>
  </g>
  <text x="100" y="110" text-anchor="middle" font-family="serif" font-size="42" font-weight="bold" fill="#D4AF37">REI</text>
  <text x="100" y="140" text-anchor="middle" font-family="serif" font-size="18" font-weight="bold" fill="#D4AF37" letter-spacing="2px">CENTRAL</text>
</svg>'''
        return HttpResponse(svg_content, content_type='image/svg+xml')

@cache_control(max_age=60*60*24)  # Cache for 24 hours
def serve_css(request, filename):
    css_path = os.path.join(settings.BASE_DIR, 'staticfiles/styles', filename)
    if os.path.exists(css_path):
        return FileResponse(open(css_path, 'rb'), content_type='text/css')
    else:
        from django.http import HttpResponseNotFound
        return HttpResponseNotFound('CSS file not found')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/listings/', include('listings.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/subscriptions/', include('subscriptions.urls')),
    # Serve manifest.json
    path('manifest.json', serve_manifest, name='manifest'),
    # Serve placeholder house image
    path('placeholder-house.svg', serve_placeholder_house, name='placeholder-house'),
    # Serve REI Central logo
    path('logo-rei-central.svg', serve_logo, name='logo'),
    # Serve CSS files with correct MIME type
    path('styles/<str:filename>', serve_css, name='serve_css'),
    # Serve favicon.svg (same as logo)
    path('favicon.svg', serve_logo, name='favicon'),
]

# Catch-all pattern to serve React frontend for all non-API routes
# This MUST be last so it doesn't override other patterns
urlpatterns += [
    re_path(r'^(?!api/)(?!admin/)(?!manifest\.json)(?!.*\.svg)(?!.*\.css)(?!styles/).*$', TemplateView.as_view(template_name='index.html'), name='react_app'),
]

# Serve media files (both development and production)
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Serve static files in development only (production uses WhiteNoise)
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)