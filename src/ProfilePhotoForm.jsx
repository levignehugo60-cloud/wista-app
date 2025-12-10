// src/ProfilePhotoForm.jsx
import React, { useState } from "react";

const CLOUD_NAME = "DA31068QS";        // depuis ton tableau de bord
const UPLOAD_PRESET = "unsigned_upload"; // preset non signé

export default function ProfilePhotoForm({ onPhotoSubmit }) {
  const [photoFile, setPhotoFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  // ----- Choix du fichier
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("❌ Le fichier doit être une image !");
      return;
    }

    if (file.size > 50 * 1024 * 1024) { // max 50 Mo
      setMessage("❌ Image trop lourde (max 50 Mo)");
      return;
    }

    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  };

  // ----- Upload direct Cloudinary (unsigned)
  const handleUpload = async () => {
    if (!photoFile) {
      setMessage("⚠️ Choisis une photo !");
      return;
    }

    setUploading(true);
    setMessage("⏳ Upload en cours...");

    try {
      const formData = new FormData();
      formData.append("file", photoFile);
      formData.append("upload_preset", UPLOAD_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );

      const data = await res.json();

      if (data.secure_url) {
        onPhotoSubmit(data.secure_url); // envoie l'URL au parent
        setPreview(data.secure_url);
        setMessage("✅ Upload réussi !");
      } else {
        throw new Error("Erreur Cloudinary : " + JSON.stringify(data));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Erreur : " + err.message);
    }

    setUploading(false);
  };

  return (
    <div style={{ textAlign: "center" }}>
      <div
        onClick={() => document.getElementById("photoInput").click()}
        style={{
          width: 180,
          height: 180,
          borderRadius: "50%",
          backgroundColor: "#fff",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
          cursor: "pointer",
          margin: "auto",
          border: "2px dashed #FF5C8D",
        }}
      >
        {preview ? (
          <img
            src={preview}
            alt="Aperçu"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <span style={{ fontSize: 50, color: "#FF5C8D" }}>📸</span>
        )}
      </div>

      <input
        type="file"
        id="photoInput"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      <button
        onClick={handleUpload}
        disabled={uploading}
        style={{
          marginTop: 20,
          padding: "10px 20px",
          backgroundColor: uploading ? "#ccc" : "#FF5C8D",
          color: "#fff",
          border: "none",
          borderRadius: 12,
          fontWeight: "bold",
          cursor: uploading ? "not-allowed" : "pointer",
          transition: "background 0.2s",
        }}
      >
        {uploading ? "Envoi en cours..." : "Valider la photo"}
      </button>

      {message && <p style={{ marginTop: 10 }}>{message}</p>}
    </div>
  );
}
