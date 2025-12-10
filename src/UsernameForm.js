// src/UsernameForm.js
import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

export default function UsernameForm({ userEmail, onSubmit }) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      alert("Choisis un pseudo !");
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, "Utilisateurs", userEmail);
      await updateDoc(userRef, { username });
      onSubmit(username); // passe au formulaire suivant
    } catch (error) {
      console.error("Erreur pseudo :", error);
      alert("Impossible d’enregistrer ton pseudo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #ff4d4d, #ff7b7b, #ffbaba)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        color: "#fff",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>Choisis ton pseudo 🎭</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Entrez un pseudo..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "8px",
            border: "none",
            width: "250px",
            textAlign: "center",
          }}
        />
        <br />
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            backgroundColor: "#fff",
            color: "#ff4d4d",
            border: "none",
            borderRadius: "12px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          {loading ? "Enregistrement..." : "Continuer"}
        </button>
      </form>
    </div>
  );
}
