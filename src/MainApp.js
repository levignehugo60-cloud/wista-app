import React from "react";

const MainApp = ({ userEmail }) => {
  return (
    <div className="h-screen flex items-center justify-center bg-green-600 text-white text-3xl">
      Bienvenue {userEmail || "Utilisateur"} ! 🎉
    </div>
  );
};

export default MainApp;
