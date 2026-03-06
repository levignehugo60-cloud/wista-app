import React, { useState, useEffect } from "react";
import { X, User } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

// 🔥 ÉTAPE 1 : On récupère la fonction "onUserClick" passée par HomePage
export default function SearchPage({ onUserClick }) {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }

    const searchUsers = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, "Utilisateurs"));
        const results = snap.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(user =>
            user.profileName?.toLowerCase().includes(query.toLowerCase())
          );

        setUsers(results);
      } catch (err) {
        console.error("Erreur recherche:", err);
      }
      setLoading(false);
    };

    searchUsers();
  }, [query]);

  return (
    <div style={container}>
      <h1 style={title}>Recherche</h1>

      {/* Barre de recherche */}
      <div style={searchWrapper}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher"
          style={searchInput}
        />
        {query && (
          <X size={18} style={clearIcon} onClick={() => setQuery("")} />
        )}
      </div>

      {/* Résultats */}
      {loading && <p>Recherche...</p>}

      {!loading && query && users.length === 0 && (
        <div style={emptyText}>Aucun utilisateur trouvé.</div>
      )}

      {users.map(user => (
        <div 
          key={user.id} 
          style={userRow}
          // 🔥 ÉTAPE 2 : On déclenche la fonction quand on clique sur la ligne
          onClick={() => {
            if (onUserClick) {
              // On prépare l'objet pour qu'il ait les bons noms de champs (photo vs profilePhoto)
              const userFormatted = {
                ...user,
                photo: user.profilePhoto // Pour être sûr que la messagerie trouve la photo
              };
              onUserClick(userFormatted);
            }
          }}
        >
          {user.profilePhoto ? (
            <img src={user.profilePhoto} alt="" style={avatar} />
          ) : (
            <User size={32} />
          )}
          <div>
            <strong>{user.profileName}</strong>
            <div style={{ fontSize: 12, color: "#777" }}>{user.email}</div>
          </div>
        </div>
      ))}

      {!query && (
        <>
          <div style={recentHeader}>Récent</div>
          <div style={emptyText}>Aucune recherche récente.</div>
        </>
      )}
    </div>
  );
}

/* STYLES (Inchangés) */
const container = { maxWidth: 600, margin: "0 auto" };
const title = { fontSize: 28, fontWeight: "bold", marginBottom: 20 };
const searchWrapper = { position: "relative", marginBottom: 20 };
const searchInput = {
  width: "100%",
  padding: "14px 40px 14px 16px",
  borderRadius: 25,
  border: "none",
  backgroundColor: "#f1f1f1",
  fontSize: 16,
  outline: "none",
};
const clearIcon = {
  position: "absolute",
  right: 14,
  top: "50%",
  transform: "translateY(-50%)",
  cursor: "pointer",
  color: "#aaa",
};
const userRow = {
  display: "flex",
  alignItems: "center",
  gap: 15,
  padding: "10px 0",
  borderBottom: "1px solid #eee",
  cursor: "pointer",
};
const avatar = {
  width: 40,
  height: 40,
  borderRadius: "50%",
  objectFit: "cover",
};
const recentHeader = { fontWeight: "bold", marginTop: 30 };
const emptyText = { textAlign: "center", color: "#8e8e8e", marginTop: 40 };