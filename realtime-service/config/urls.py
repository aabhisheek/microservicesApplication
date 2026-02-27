from django.urls import path, include

urlpatterns = [
    path("realtime/", include("rooms.urls")),
]
