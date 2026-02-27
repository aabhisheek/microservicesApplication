import json
from channels.generic.websocket import AsyncWebsocketConsumer


class RoomConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time room signaling / chat.
    All users in the same room_name receive each other's messages.
    """

    async def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.room_group = f"room_{self.room_name}"
        self.user_id = self.scope.get("user_id")

        if not self.user_id:
            await self.close(code=4001)
            return

        await self.channel_layer.group_add(self.room_group, self.channel_name)
        await self.accept()

        # Notify others
        await self.channel_layer.group_send(
            self.room_group,
            {
                "type": "user_joined",
                "user_id": self.user_id,
                "email": self.scope.get("user_email", ""),
            },
        )

    async def disconnect(self, close_code):
        if hasattr(self, "room_group"):
            await self.channel_layer.group_send(
                self.room_group,
                {
                    "type": "user_left",
                    "user_id": self.user_id,
                },
            )
            await self.channel_layer.group_discard(self.room_group, self.channel_name)

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({"error": "Invalid JSON"}))
            return

        msg_type = data.get("type", "chat")

        await self.channel_layer.group_send(
            self.room_group,
            {
                "type": "room_message",
                "message": data.get("message", ""),
                "msg_type": msg_type,
                "user_id": self.user_id,
                "email": self.scope.get("user_email", ""),
            },
        )

    # ── Event handlers ────────────────────────────────────────────────────────

    async def room_message(self, event):
        await self.send(text_data=json.dumps({
            "type": event["msg_type"],
            "message": event["message"],
            "user_id": event["user_id"],
            "email": event["email"],
        }))

    async def user_joined(self, event):
        await self.send(text_data=json.dumps({
            "type": "user_joined",
            "user_id": event["user_id"],
            "email": event["email"],
        }))

    async def user_left(self, event):
        await self.send(text_data=json.dumps({
            "type": "user_left",
            "user_id": event["user_id"],
        }))
