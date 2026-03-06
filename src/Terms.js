import React from "react";

export default function Terms({ onBack }) {
  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        <h2 style={{ textAlign: "center", color: "#3BBCE3" }}>Conditions d'Utilisation</h2>
        <div style={textContainerStyle}>
          <p><strong>1. Acceptation</strong> : En utilisant Wista, vous acceptez ces règles.</p>
          <p><strong>2. Respect</strong> : Tout harcèlement ou contenu haineux entraînera un bannissement immédiat.</p>
          <p><strong>3. Données</strong> : Nous collectons votre email uniquement pour le fonctionnement du compte. Nous ne vendons pas vos données.</p>
          <p><strong>4. Sécurité</strong> : Vous êtes responsable de la confidentialité de votre mot de passe.</p>
          <p><em>Wista se réserve le droit de modifier ces conditions à tout moment.</em></p>
        </div>
        <button onClick={onBack} style={buttonStyle}>Retour</button>
      </div>
    </div>
  );
}

// Styles
const containerStyle = {
  height: "100vh", width: "100vw", display: "flex", justifyContent: "center", alignItems: "center",
  background: "linear-gradient(90deg, #CFE58C 0%, #3BBCE3 100%)", fontFamily: "sans-serif"
};
const contentStyle = {
  backgroundColor: "#fff", padding: "30px", borderRadius: "16px", width: "80%", maxWidth: "400px", color: "#333", boxShadow: "0 8px 20px rgba(0,0,0,0.2)"
};
const textContainerStyle = { maxHeight: "300px", overflowY: "auto", marginBottom: "20px", fontSize: "14px", lineHeight: "1.5" };
const buttonStyle = { width: "100%", padding: "12px", backgroundColor: "#3BBCE3", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" };