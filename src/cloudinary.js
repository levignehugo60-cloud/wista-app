// src/cloudinary.js

export const uploadToCloudinary = async (file, folder = "uploads") => {
    if (!file) throw new Error("Aucun fichier fourni pour l'upload");
  
    const formData = new FormData();
    formData.append("file", file);
  
    // 🔹 Upload preset exact, unsigned
    formData.append("upload_preset", "unsigned_upload"); 
    formData.append("folder", folder); // dossiers dynamiques
  
    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/da31068qs/image/upload", // 🔹 Cloud Name correct
        {
          method: "POST",
          body: formData,
        }
      );
  
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Upload Cloudinary échoué: ${errText}`);
      }
  
      const data = await res.json();
  
      if (!data.secure_url) {
        throw new Error("Upload Cloudinary échoué: pas d'URL retournée");
      }
  
      return data.secure_url; // ✅ Retourne uniquement l'URL
    } catch (err) {
      console.error("Erreur upload Cloudinary:", err);
      throw err; // laisse App.js catcher l'erreur
    }
  };
  