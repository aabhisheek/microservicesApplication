from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health),
    path("rooms/", views.list_rooms),
    path("rooms/create/", views.create_room),
    path("rooms/<str:room_id>/join/", views.join_room),
    path("rooms/<str:room_id>/", views.delete_room),
]
