from django.contrib import admin
from django.urls import include, path
from django.http import JsonResponse


def api_root(request):
    return JsonResponse({
        'service': 'Smart Community Portal API',
        'status': 'ok',
        'admin': '/django-admin/',
        'api': '/api/',
        'frontend_development_url': 'http://localhost:5173/',
    })

urlpatterns = [
    path('', api_root, name='api-root'),
    path('django-admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('accounts.portal_urls')),
    path('api/', include('reports.urls')),
    path('api/', include('projects.urls')),
    path('api/', include('events.urls')),
    path('api/', include('announcements.urls')),
]
