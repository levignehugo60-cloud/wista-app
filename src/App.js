// src/App.js
import React, { useState } from "react";

import AuthForm from "./AuthForm";
import BirthDateForm from "./BirthDateForm";
import ProfilePhotoForm from "./ProfilePhotoForm";
import HomePage from "./HomePage";

function App() {
  const [userEmail, setUserEmail] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [birthdate, setBirthdate] = useState(null);
  const [currentPage, setCurrentPage] = useState("auth");
  const [homeSection, setHomeSection] = useState("home");

  // ---- LOGIN / REGISTER ---- //
  const handleAuthSuccess = (email, password, isRegister) => {
    if (!email || !password) return;
    setUserEmail(email);
    setCurrentPage("birthdate");
  };

  // ---- BIRTHDATE ---- //
  const handleBirthdateSubmit = (date) => {
    setBirthdate(date);
    setCurrentPage("profilePhoto");
  };

  // ---- PROFILE PHOTO ---- //
  const handlePhotoSubmit = (photoUrl) => {
    setProfilePhoto(photoUrl);
    setCurrentPage("home");
  };

  // ---- RENDER ---- //
  const renderPage = () => {
    switch (currentPage) {
      case "auth":
        return <AuthForm onAuthSuccess={handleAuthSuccess} />;

      case "birthdate":
        return <BirthDateForm onSubmit={handleBirthdateSubmit} />;

      case "profilePhoto":
        return (
          <div style={profilePhotoContainerStyle}>
            <h2>Ajoute ta photo de profil</h2>
            <ProfilePhotoForm onPhotoSubmit={handlePhotoSubmit} />
          </div>
        );

      case "home":
        return (
          <HomePage
            userEmail={userEmail}
            profilePhoto={profilePhoto}
            birthdate={birthdate} // utilisé pour éviter le warning
            currentPage={homeSection}
            onNavigate={setHomeSection}
          />
        );

      default:
        return <div>Erreur : page inconnue</div>;
    }
  };

  return <div style={{ height: "100vh", overflow: "hidden" }}>{renderPage()}</div>;
}

// ---- STYLES ---- //
const profilePhotoContainerStyle = {
  background: "linear-gradient(135deg, #ff4d4d, #ff7b7b, #ffbaba)",
  height: "100vh",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  color: "#fff",
};

export default App;
