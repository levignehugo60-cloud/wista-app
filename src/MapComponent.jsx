import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { io } from "socket.io-client";

// 🔌 Connexion socket
const socket = io("http://localhost:3001");

// 🔧 Fix Leaflet resize
function FixMapSize() {
  const map = useMap();

  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }, [map]);

  return null;
}

export default function MapComponent({ profilePhoto, username, userId }) {
  const [position, setPosition] = useState(null);
  const [heading, setHeading] = useState(0);
  const [satellite, setSatellite] = useState(true);
  const [friends, setFriends] = useState([]);

  // 📡 GPS temps réel
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, heading } = pos.coords;
        setPosition([latitude, longitude]);
        if (heading !== null) setHeading(heading);

        socket.emit("sendLocation", {
          userId,
          username,
          photo: profilePhoto,
          lat: latitude,
          lng: longitude,
        });
      },
      (err) => console.error(err),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [username, profilePhoto, userId]);

  // 📥 Positions des amis
  useEffect(() => {
    socket.on("friendsLocations", (data) => {
      setFriends((prev) => {
        const others = prev.filter((f) => f.userId !== data.userId);
        return [...others, data];
      });
    });

    return () => socket.off("friendsLocations");
  }, []);

  // 🧭 Icône utilisateur
  const userIcon = useMemo(() => {
    return L.divIcon({
      className: "user-location-icon",
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;
          transform:rotate(${heading}deg)">
          <div style="
            background-image:url('${profilePhoto || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}');
            background-size:cover;
            width:46px;
            height:46px;
            border-radius:50%;
            border:3px solid #0d6efd;
            box-shadow:0 0 10px rgba(0,0,0,0.4);
          "></div>
          <div style="
            background:rgba(255,255,255,0.95);
            padding:2px 8px;
            border-radius:10px;
            font-size:12px;
            margin-top:4px;
            font-weight:600;
          ">
            ${username || "Moi"}
          </div>
        </div>
      `,
      iconSize: [60, 80],
      iconAnchor: [30, 45],
    });
  }, [profilePhoto, username, heading]);

  // 👥 Icône ami
  const friendIcon = (friend) =>
    L.divIcon({
      className: "user-location-icon",
      html: `
        <div style="display:flex;flex-direction:column;align-items:center">
          <div style="
            background-image:url('${friend.photo}');
            background-size:cover;
            width:42px;
            height:42px;
            border-radius:50%;
            border:3px solid #28a745;
          "></div>
          <div style="
            background:rgba(255,255,255,0.9);
            padding:2px 8px;
            border-radius:10px;
            font-size:12px;
            margin-top:4px;
          ">
            ${friend.username}
          </div>
        </div>
      `,
      iconSize: [60, 80],
      iconAnchor: [30, 45],
    });

  if (!position) {
    return <p style={{ padding: 20 }}>📍 Localisation en cours…</p>;
  }

  return (
    <div
      style={{
        height: "calc(100vh - 140px)", // 🔥 IMPORTANT
        width: "100%",
        position: "relative",
      }}
    >
      {/* 🔁 Bouton Satellite */}
      <button
        onClick={() => setSatellite(!satellite)}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          zIndex: 1000,
          padding: "8px 12px",
          borderRadius: 8,
          border: "none",
          cursor: "pointer",
          background: "#0d6efd",
          color: "white",
          fontWeight: "bold",
        }}
      >
        {satellite ? "🛰️ Satellite" : "🗺️ Carte"}
      </button>

      <MapContainer
        center={position}
        zoom={15}
        minZoom={3}
        style={{ height: "100%", width: "100%" }}
      >
        <FixMapSize />

        {satellite ? (
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution="© Esri"
          />
        ) : (
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap"
          />
        )}

        {/* 👤 Moi */}
        <Marker position={position} icon={userIcon}>
          <Popup>📍 Vous êtes ici</Popup>
        </Marker>

        {/* 👥 Amis */}
        {friends.map((friend) => (
          <Marker
            key={friend.userId}
            position={[friend.lat, friend.lng]}
            icon={friendIcon(friend)}
          />
        ))}
      </MapContainer>
    </div>
  );
}
