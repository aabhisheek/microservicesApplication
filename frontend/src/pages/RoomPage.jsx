import { useEffect, useRef, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
  ControlBar,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { useAuth } from "../context/AuthContext";

const WS_BASE = import.meta.env.VITE_REALTIME_WS_URL || "ws://localhost:8083";

export default function RoomPage() {
  const { roomId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const wsRef = useRef(null);
  const chatEndRef = useRef(null);

  const token = state?.token;
  const livekitUrl = state?.url
    || import.meta.env.VITE_LIVEKIT_URL
    || "wss://firstproject-bm0ckhc0.livekit.cloud";

  // Connect to Django Channels for text chat
  useEffect(() => {
    const jwtToken = localStorage.getItem("token");
    const ws = new WebSocket(
      `${WS_BASE}/ws/rooms/${roomId}/?token=${jwtToken}`
    );
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "chat" || data.type === "user_joined" || data.type === "user_left") {
        setMessages((prev) => [...prev, data]);
      }
    };

    return () => ws.close();
  }, [roomId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendMessage(e) {
    e.preventDefault();
    if (!input.trim() || !wsRef.current) return;
    wsRef.current.send(JSON.stringify({ type: "chat", message: input }));
    setInput("");
  }

  if (!token) {
    return (
      <div className="page" style={{ textAlign: "center", paddingTop: 80 }}>
        <p style={{ color: "var(--text-muted)" }}>No room token found.</p>
        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/rooms")}>
          Back to Rooms
        </button>
      </div>
    );
  }

  return (
    <div style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div
        style={{
          padding: "12px 24px",
          background: "var(--surface)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 600 }}>Room: {roomId}</h2>
        <button className="btn btn-danger btn-sm" onClick={() => navigate("/rooms")}>
          Leave
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* LiveKit video area */}
        <div style={{ flex: 1, background: "#000", position: "relative" }}>
          <LiveKitRoom
            token={token}
            serverUrl={livekitUrl}
            connect={true}
            video={true}
            audio={true}
            style={{ height: "100%" }}
          >
            <RoomAudioRenderer />
            <VideoConference />
            <ControlBar />
          </LiveKitRoom>
        </div>

        {/* Text chat sidebar */}
        <div
          style={{
            width: 300,
            background: "var(--surface)",
            borderLeft: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", fontSize: 13, fontWeight: 600 }}>
            Chat
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            {messages.map((m, i) => (
              <div key={i}>
                {m.type === "chat" && (
                  <div>
                    <span style={{ fontSize: 11, color: "var(--primary)", fontWeight: 600 }}>
                      {m.email || `User ${m.user_id}`}
                    </span>
                    <p style={{ fontSize: 13, marginTop: 2 }}>{m.message}</p>
                  </div>
                )}
                {m.type === "user_joined" && (
                  <p style={{ fontSize: 11, color: "var(--secondary)", textAlign: "center" }}>
                    {m.email || `User ${m.user_id}`} joined
                  </p>
                )}
                {m.type === "user_left" && (
                  <p style={{ fontSize: 11, color: "var(--text-muted)", textAlign: "center" }}>
                    User {m.user_id} left
                  </p>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={sendMessage}
            style={{
              padding: 12,
              borderTop: "1px solid var(--border)",
              display: "flex",
              gap: 8,
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              style={{
                flex: 1,
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                color: "var(--text)",
                padding: "8px 10px",
                fontSize: 13,
              }}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
