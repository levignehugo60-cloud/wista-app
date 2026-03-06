import React, { useState, useEffect } from "react";
// Importation nécessaire pour déconnecter l'utilisateur
import { getAuth, signOut } from "firebase/auth";

export default function EmailCodeForm({ email, generatedCode, onVerified, onResend }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleResendClick = () => {
    if (canResend) {
      setTimer(30);
      setCanResend(false);
      onResend();
      setError("");
    }
  };

  // FONCTION CORRIGÉE POUR CHANGER D'EMAIL
  const handleSwitchEmail = async () => {
    try {
      const auth = getAuth();
      await signOut(auth); // On déconnecte le compte "en attente"
      window.location.reload(); // On recharge proprement
    } catch (err) {
      window.location.reload();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code === String(generatedCode)) {
      onVerified();
    } else {
      setError("Code incorrect. Vérifie tes e-mails.");
    }
  };

  return (
    <div style={containerStyle}>
      <h1 style={titleStyle}>Wista 💬</h1>

      <div style={formStyle}>
        <h2 style={{ textAlign: "center", fontSize: "18px", marginBottom: "10px" }}>
          Vérification
        </h2>

        <p style={infoTextStyle}>
          Un code a été envoyé à :<br />
          <span style={{ color: "#fff", fontWeight: "bold" }}>{email}</span>
        </p>

        {error && <p style={errorStyle}>{error}</p>}

        <form onSubmit={handleSubmit} style={formInnerStyle}>
          <input
            type="text"
            placeholder="000000"
            value={code}
            onChange={(e) => {
              setError("");
              setCode(e.target.value.replace(/\D/g, ""));
            }}
            style={inputStyle}
            maxLength="6"
            autoFocus
          />

          <button type="submit" style={buttonStyle}>
            Vérifier le compte
          </button>
        </form>

        <div style={{ marginTop: "15px", textAlign: "center" }}>
          <button
            type="button"
            onClick={handleResendClick}
            disabled={!canResend}
            style={resendButtonStyle(canResend)}
          >
            {canResend ? "Renvoyer un code" : `Renvoyer dans ${timer}s`}
          </button>
        </div>

        {/* CLIC CORRIGÉ ICI */}
        <p 
          onClick={handleSwitchEmail} 
          style={switchTextStyle}
        >
          Utiliser un autre email
        </p>
      </div>
    </div>
  );
}

/* ================= STYLES (Inchangés) ================= */

const containerStyle = {
  height: "100vh",
  width: "100vw",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  flexDirection: "column",
  color: "#fff",
  fontFamily: "sans-serif",
  margin: 0,
  overflow: "hidden",
  background: `radial-gradient(circle at top left, #FFF6A5 0%, #F7E96A 20%, #CDE7A0 45%, rgba(205,231,160,0.6) 60%, transparent 75%), linear-gradient(90deg, #CFE58C 0%, #9ED9B5 35%, #6FD3C6 60%, #3BBCE3 100%)`
};

const titleStyle = {
  marginBottom: 20,
  fontSize: "40px",
  fontWeight: "bold",
  textShadow: "2px 2px 10px rgba(0,0,0,0.25)"
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  backgroundColor: "rgba(255, 255, 255, 0.15)",
  padding: "30px",
  borderRadius: "16px",
  width: "300px",
  boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255, 255, 255, 0.15)"
};

const formInnerStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "10px"
};

const infoTextStyle = {
  fontSize: "14px",
  textAlign: "center",
  color: "#eee",
  marginBottom: "20px"
};

const inputStyle = {
  padding: "12px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  fontSize: "18px",
  textAlign: "center"
};

const buttonStyle = {
  backgroundColor: "#fff",
  color: "#3BBCE3",
  border: "none",
  borderRadius: "8px",
  padding: "12px",
  fontWeight: "bold",
  cursor: "pointer",
  fontSize: "16px",
  marginTop: "10px"
};

const resendButtonStyle = (canResend) => ({
  background: "none",
  border: "none",
  color: "#fff",
  fontSize: "13px",
  textDecoration: "underline",
  cursor: canResend ? "pointer" : "not-allowed",
  opacity: canResend ? 1 : 0.6
});

const switchTextStyle = {
  textAlign: "center",
  color: "#fff",
  cursor: "pointer",
  marginTop: "15px",
  textDecoration: "underline",
  fontSize: "14px"
};

const errorStyle = {
  backgroundColor: "rgba(0,0,0,0.35)",
  padding: "8px",
  borderRadius: "5px",
  fontSize: "12px",
  marginBottom: "10px",
  textAlign: "center"
};