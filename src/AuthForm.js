import React, { useState } from "react";

export default function AuthForm({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Simule une "base de données" locale
  const [users, setUsers] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;

    if (isLogin) {
      // Connexion
      if (!users[email] || users[email].password !== password) {
        alert("Email ou mot de passe incorrect");
        return;
      }
    } else {
      // Inscription
      if (users[email]) {
        alert("Utilisateur déjà existant");
        return;
      }
      setUsers((prev) => ({
        ...prev,
        [email]: { email, password },
      }));
    }

    // Simule la réponse backend
    onAuthSuccess(email, password, !isLogin);
  };

  return (
    <div style={containerStyle}>
      <h1 style={titleStyle}>Wista 💬</h1>
      <form onSubmit={handleSubmit} style={formStyle}>
        <input
          type="email"
          placeholder="Adresse e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />
        <button type="submit" style={buttonStyle}>
          {isLogin ? "Se connecter" : "S'inscrire"}
        </button>
        <p onClick={() => setIsLogin(!isLogin)} style={switchTextStyle}>
          {isLogin ? "Créer un compte" : "Déjà inscrit ? Se connecter"}
        </p>
      </form>
    </div>
  );
}

// ---- Styles ---- //
const containerStyle = {
  height: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
  color: "#fff",
  background: "linear-gradient(-45deg, #FF5C8D, #FF3D3D, #9B5DE5, #00BBF9, #FEE440)",
  backgroundSize: "400% 400%",
  animation: "gradientBG 10s ease infinite",
};

const titleStyle = { marginBottom: 20, fontSize: "32px", fontWeight: "bold" };
const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  backgroundColor: "rgba(255, 255, 255, 0.15)",
  padding: "30px",
  borderRadius: "16px",
  width: "300px",
  color: "#fff",
  boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
  backdropFilter: "blur(10px)",
};
const inputStyle = { padding: "10px", borderRadius: "8px", border: "none", outline: "none" };
const buttonStyle = { backgroundColor: "#fff", color: "#FF5C8D", border: "none", borderRadius: "8px", padding: "10px", fontWeight: "bold", cursor: "pointer", transition: "0.3s" };
const switchTextStyle = { textAlign: "center", color: "#fff", cursor: "pointer", marginTop: "10px" };
