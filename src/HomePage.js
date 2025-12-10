// src/HomePage.jsx
import React from "react";
import { Home, Search, Bell, User } from "lucide-react";

export default function HomePage({ userEmail, profilePhoto, onNavigate, currentPage }) {
  // Style pour la photo de profil dans le titre
  const profileImageStyle = {
    width: "60px", 
    height: "60px", 
    borderRadius: "50%",
    marginRight: "15px", 
    objectFit: "cover",
    // Suppression de la bordure bleue
    // border: "3px solid #007bff", 
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "Arial, sans-serif" }}>
      {/* Sidebar gauche */}
      <div
        style={{
          width: "240px",
          backgroundColor: "#fff",
          borderRight: "1px solid #ddd",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 10px",
        }}
      >
        <div>
          {/* Nom de l'application */}
          <h2
            style={{
              fontSize: "22px",
              fontWeight: "bold",
              marginBottom: "30px",
              textAlign: "center",
              color: "#007bff",
            }}
          >
            Wista
          </h2>

          <SidebarButton
            icon={<Home />}
            label="Accueil"
            active={currentPage === "home"}
            onClick={() => onNavigate("home")}
          />
          <SidebarButton
            icon={<Search />}
            label="Recherche"
            active={currentPage === "search"}
            onClick={() => onNavigate("search")}
          />
          <SidebarButton
            icon={<Bell />}
            label="Notifications"
            active={currentPage === "notifications"}
            onClick={() => onNavigate("notifications")}
          />
          <SidebarButton
            icon={<User />}
            label="Profil"
            active={currentPage === "profile"}
            onClick={() => onNavigate("profile")}
          />
        </div>

        <div style={{ textAlign: "center", fontSize: "12px", color: "#777" }}>
          Connecté : <br />
          <strong>{userEmail}</strong>
        </div>
      </div>

      {/* Contenu principal */}
      <div style={{ flex: 1, backgroundColor: "#fafafa", padding: "40px" }}>
        {currentPage === "home" && <h2>🏠 Accueil</h2>}
        {currentPage === "search" && <h2>🔍 Recherche</h2>}
        {currentPage === "notifications" && <h2>🔔 Notifications</h2>}
        {currentPage === "profile" && (
          <div>
            <h2
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: "20px",
                fontSize: "28px", 
              }}
            >
              {/* Photo de profil déplacée dans le titre */}
              {profilePhoto && (
                <img
                  src={profilePhoto}
                  alt="Profil de l'utilisateur"
                  style={profileImageStyle}
                />
              )}
              Profil
            </h2>
            <p style={{ fontSize: "18px", color: "#333", marginLeft: profilePhoto ? "75px" : "0" }}>
                {/* Marge pour aligner l'email avec le contenu */}
              Email : <strong>{userEmail}</strong>
            </p>
            {/* L'ancien bloc <img> a été supprimé */}
          </div>
        )}
      </div>
    </div>
  );
}

// Composant pour les boutons de la sidebar
function SidebarButton({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "none",
        border: "none",
        cursor: "pointer",
        fontSize: "16px",
        padding: "10px",
        width: "100%",
        textAlign: "left",
        borderRadius: "8px",
        color: active ? "#007bff" : "#333",
        backgroundColor: active ? "rgba(0,123,255,0.1)" : "transparent",
        transition: "background 0.2s",
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}