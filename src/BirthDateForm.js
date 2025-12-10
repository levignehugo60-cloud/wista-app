import React, { useState } from "react";

export default function BirthDateForm({ userEmail, onSubmit }) {
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!day || !month || !year) {
      alert("Veuillez entrer une date complète !");
      return;
    }

    const birthdate = new Date(year, month - 1, day);
    const today = new Date();

    // Calcul de l’âge
    let age = today.getFullYear() - birthdate.getFullYear();
    const monthDiff = today.getMonth() - birthdate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthdate.getDate())
    ) {
      age--;
    }

    // Vérifie si l’âge est inférieur à 15 ans
    if (age < 15) {
      alert("🚫 Désolé, tu dois avoir au moins 15 ans pour utiliser cette application.");
      return;
    }

    onSubmit(birthdate.toISOString().split("T")[0]); // Renvoie la date sous format "YYYY-MM-DD"
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)", // 🌸 fond uniforme rose/orange
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        color: "#fff",
        textAlign: "center",
      }}
    >
      <h2 style={{ marginBottom: "30px", fontWeight: "bold" }}>
        Bonjour {userEmail}, entrez votre date de naissance 🎂
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          gap: "10px",
          background: "#fff",
          borderRadius: "12px",
          padding: "15px 20px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          alignItems: "center",
        }}
      >
        {/* Jour */}
        <select
          value={day}
          onChange={(e) => setDay(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "14px",
          }}
        >
          <option value="">Jour</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>

        {/* Mois */}
        <select
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "14px",
          }}
        >
          <option value="">Mois</option>
          <option value="1">Janvier</option>
          <option value="2">Février</option>
          <option value="3">Mars</option>
          <option value="4">Avril</option>
          <option value="5">Mai</option>
          <option value="6">Juin</option>
          <option value="7">Juillet</option>
          <option value="8">Août</option>
          <option value="9">Septembre</option>
          <option value="10">Octobre</option>
          <option value="11">Novembre</option>
          <option value="12">Décembre</option>
        </select>

        {/* Année */}
        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "14px",
          }}
        >
          <option value="">Année</option>
          {Array.from({ length: 100 }, (_, i) => 2025 - i).map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <button
          type="submit"
          style={{
            padding: "8px 20px",
            backgroundColor: "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Valider
        </button>
      </form>
    </div>
  );
}
