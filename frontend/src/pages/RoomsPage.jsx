import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { realtimeApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function RoomsPage() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 10000);
    return () => clearInterval(interval);
  }, []);

  async function fetchRooms() {
    try {
      const res = await realtimeApi.listRooms();
      setRooms(res.data);
    } catch {
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    setCreating(true);
    setError("");
    try {
      const res = await realtimeApi.createRoom({ name: newRoomName, is_public: true });
      const { room_id, livekit_token, livekit_url } = res.data;
      navigate(`/rooms/${room_id}`, { state: { token: livekit_token, url: livekit_url } });
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create room");
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin(roomId) {
    try {
      const res = await realtimeApi.joinRoom(roomId);
      const { livekit_token, livekit_url } = res.data;
      navigate(`/rooms/${roomId}`, { state: { token: livekit_token, url: livekit_url } });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to join room");
    }
  }

  if (!isAuth) {
    return (
      <div className="page" style={{ textAlign: "center", paddingTop: 80 }}>
        <h2 style={{ color: "var(--text-muted)" }}>Sign in to access Live Rooms</h2>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Live Rooms</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Create Room
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200,
          }}
          onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}
        >
          <div className="card" style={{ width: 400, maxWidth: "90vw" }}>
            <h3 style={{ marginBottom: 20, fontSize: 18, fontWeight: 700 }}>Create Room</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Room Name</label>
                <input
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="e.g. Team Standup"
                  required
                />
              </div>
              {error && <p className="error-msg" style={{ marginBottom: 12 }}>{error}</p>}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? "Creating..." : "Create & Join"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 80, color: "var(--text-muted)" }}>
          Loading rooms...
        </div>
      ) : rooms.length === 0 ? (
        <div style={{ textAlign: "center", padding: 80, color: "var(--text-muted)" }}>
          No rooms yet. Create the first one!
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {rooms.map((room) => (
            <div key={room.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>{room.name}</h3>
                <span className="badge badge-success">
                  {room.participant_count} online
                </span>
              </div>
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                Host: {room.host}
              </p>
              <button
                className="btn btn-primary"
                style={{ marginTop: "auto" }}
                onClick={() => handleJoin(room.id)}
              >
                Join Room →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
