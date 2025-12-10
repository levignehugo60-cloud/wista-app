import React from "react";

function ChatInterface({ userEmail, onLogout }) {
  return (
    <div style={{ padding: "20px" }}>
      <h2>Bienvenue dans le chat, {userEmail} 👋</h2>
      <button onClick={onLogout}>Se déconnecter</button>
      <p>Ici tu pourras bientôt envoyer des messages...</p>
    </div>
  );
}

export default ChatInterface;
