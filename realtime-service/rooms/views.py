import os
import uuid
import jwt as pyjwt
from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

# In-memory room registry (swap for Redis/DB in production)
ROOMS: dict[str, dict] = {}


def _get_user_from_request(request):
    """Extract user info from JWT Bearer token."""
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None, "Authorization header missing"
    token = auth[7:]
    try:
        payload = pyjwt.decode(
            token,
            settings.JWT_PUBLIC_KEY,
            algorithms=["RS256"],
        )
        return payload, None
    except pyjwt.ExpiredSignatureError:
        return None, "Token expired"
    except pyjwt.InvalidTokenError:
        return None, "Invalid token"


@api_view(["GET"])
def health(request):
    return Response({"status": "ok", "service": "realtime-service"})


@api_view(["GET"])
def list_rooms(request):
    user, err = _get_user_from_request(request)
    if err:
        return Response({"error": err}, status=status.HTTP_401_UNAUTHORIZED)

    public_rooms = [
        {
            "id": rid,
            "name": r["name"],
            "host": r["host_email"],
            "participant_count": r["participant_count"],
            "created_at": r["created_at"],
        }
        for rid, r in ROOMS.items()
        if r.get("is_public", True)
    ]
    return Response(public_rooms)


@api_view(["POST"])
def create_room(request):
    user, err = _get_user_from_request(request)
    if err:
        return Response({"error": err}, status=status.HTTP_401_UNAUTHORIZED)

    name = request.data.get("name", "").strip()
    if not name:
        return Response({"error": "Room name required"}, status=status.HTTP_400_BAD_REQUEST)

    room_id = str(uuid.uuid4())[:8]

    # Generate LiveKit token for host
    lk_token = _generate_livekit_token(
        room_name=room_id,
        participant_identity=str(user["user_id"]),
        participant_name=user.get("email", "host"),
        can_publish=True,
        can_subscribe=True,
    )

    ROOMS[room_id] = {
        "name": name,
        "host_id": user["user_id"],
        "host_email": user.get("email", ""),
        "is_public": request.data.get("is_public", True),
        "participant_count": 0,
        "created_at": _now_iso(),
    }

    return Response(
        {
            "room_id": room_id,
            "room_name": name,
            "livekit_token": lk_token,
            "livekit_url": settings.LIVEKIT_URL,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def join_room(request, room_id):
    user, err = _get_user_from_request(request)
    if err:
        return Response({"error": err}, status=status.HTTP_401_UNAUTHORIZED)

    room = ROOMS.get(room_id)
    if not room:
        return Response({"error": "Room not found"}, status=status.HTTP_404_NOT_FOUND)

    lk_token = _generate_livekit_token(
        room_name=room_id,
        participant_identity=str(user["user_id"]),
        participant_name=user.get("email", "guest"),
        can_publish=True,
        can_subscribe=True,
    )

    ROOMS[room_id]["participant_count"] = room.get("participant_count", 0) + 1

    return Response({
        "room_id": room_id,
        "room_name": room["name"],
        "livekit_token": lk_token,
        "livekit_url": settings.LIVEKIT_URL,
    })


@api_view(["DELETE"])
def delete_room(request, room_id):
    user, err = _get_user_from_request(request)
    if err:
        return Response({"error": err}, status=status.HTTP_401_UNAUTHORIZED)

    room = ROOMS.get(room_id)
    if not room:
        return Response({"error": "Room not found"}, status=status.HTTP_404_NOT_FOUND)

    if room["host_id"] != user["user_id"]:
        return Response({"error": "Only the host can delete this room"}, status=status.HTTP_403_FORBIDDEN)

    del ROOMS[room_id]
    return Response({"message": "Room deleted"})


# ── LiveKit helpers ────────────────────────────────────────────────────────────

def _generate_livekit_token(
    room_name: str,
    participant_identity: str,
    participant_name: str,
    can_publish: bool = True,
    can_subscribe: bool = True,
) -> str:
    """Generate a LiveKit access token using HS256 JWT."""
    import time

    api_key = settings.LIVEKIT_API_KEY
    api_secret = settings.LIVEKIT_API_SECRET

    now = int(time.time())
    payload = {
        "iss": api_key,
        "sub": participant_identity,
        "iat": now,
        "exp": now + 3600,  # 1 hour
        "nbf": now,
        "name": participant_name,
        "video": {
            "roomJoin": True,
            "room": room_name,
            "canPublish": can_publish,
            "canSubscribe": can_subscribe,
        },
    }

    return pyjwt.encode(payload, api_secret, algorithm="HS256")


def _now_iso() -> str:
    from datetime import datetime, timezone
    return datetime.now(timezone.utc).isoformat()
