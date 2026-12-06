from django.contrib import admin
from django.urls import path, include, re_path
from .views import VueAppView

urlpatterns = [
    # Django administration
    path('admin/', admin.site.urls),

    # Django REST API
    path('api/', include('events.urls')),

    # Vue application
    re_path(
        r'^(?!api/|admin/|static/).*$', 
        VueAppView.as_view(),
        name='vue-app'
    ),
]