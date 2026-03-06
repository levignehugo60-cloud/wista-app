import React, { useState } from "react";

export default function ProfilePhotoForm({ onPhotoSubmit }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile)); // ✅ PREVIEW LOCAL (safe)
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onPhotoSubmit(file); // ✅ ON ENVOIE LE FILE, PAS LE BASE64
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={titleStyle}>Ajoute une photo de profil</h2>

        <label htmlFor="fileInput" style={{ cursor: "pointer" }}>
          <div style={photoCircle}>
            {preview ? (
              <img src={preview} alt="Aperçu" style={imageStyle} />
            ) : (
              <div style={placeholderStyle}>
                <span style={{ fontSize: "60px", color: "#9B5DE5" }}>👤</span>
                <div style={plusBadge}>+</div>
              </div>
            )}
          </div>
        </label>

        <form onSubmit={handleSubmit}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            id="fileInput"
            style={{ display: "none" }}
          />

          <button type="submit" style={buttonStyle}>
            {file ? "Terminer" : "Passer cette étape"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ---- STYLES ----
const containerStyle = {
  height: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontFamily: "sans-serif",
  margin: 0,
  overflow: "hidden",
  color: "#fff",
  background: `
    radial-gradient(
      circle at top left,
      #FFF6A5 0%,
      #F7E96A 20%,
      #CDE7A0 45%,
      rgba(205,231,160,0.6) 60%,
      transparent 75%
    ),
    linear-gradient(
      90deg,
      #CFE58C 0%,
      #9ED9B5 35%,
      #6FD3C6 60%,
      #3BBCE3 100%
    )
  `
};

const cardStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.2)",
  padding: "40px",
  borderRadius: "30px",
  backdropFilter: "blur(20px)",
  textAlign: "center",
  width: "320px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  border: "1px solid rgba(255,255,255,0.3)"
};

const titleStyle = { 
  marginBottom: "30px", 
  fontSize: "22px", 
  fontWeight: "bold",
  lineHeight: "1.2"
};

const photoCircle = {
  width: "140px",
  height: "140px",
  borderRadius: "50%",
  backgroundColor: "#fff",
  margin: "0 auto 30px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  position: "relative",
  overflow: "visible",
  transition: "transform 0.2s",
};

const placeholderStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center"
};

const plusBadge = {
  position: "absolute",
  bottom: "5px",
  right: "5px",
  backgroundColor: "#00BBF9",
  width: "35px",
  height: "35px",
  borderRadius: "50%",
  border: "3px solid #fff",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontSize: "20px",
  fontWeight: "bold",
  color: "white"
};

const imageStyle = { 
  width: "100%", 
  height: "100%", 
  objectFit: "cover",
  borderRadius: "50%"
};

const buttonStyle = {
  width: "100%",
  padding: "14px",
  borderRadius: "12px",
  border: "none",
  backgroundColor: "#fff",
  color: "#9B5DE5",
  fontWeight: "bold",
  cursor: "pointer",
  fontSize: "16px",
  transition: "0.3s"
};
