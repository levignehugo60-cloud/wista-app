import React, { useState, useEffect, useCallback, useRef } from "react";
import emailjs from "@emailjs/browser";
import { auth, db } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { uploadToCloudinary } from "./cloudinary";
import { APP_CONFIG } from "./config";

import AuthForm from "./AuthForm";
import EmailCodeForm from "./EmailCodeForm";
import BirthDateForm from "./BirthDateForm";
import ProfilePhotoForm from "./ProfilePhotoForm";
import HomePage from "./HomePage";

import "./App.css";

function App() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [currentStep, setCurrentStep] = useState("auth");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [birthdate, setBirthdate] = useState(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(null);
  
  // États pour le pseudo et le nom complet
  const [profileName, setProfileName] = useState("");
  const [fullName, setFullName] = useState("");
  
  const [homeSection, setHomeSection] = useState("feed");

  const [isSessionVerified, setIsSessionVerified] = useState(() => {
    return localStorage.getItem("isWistaVerified") === "true";
  });

  const hasSentCode = useRef(false);
  const LOGO_URL = "https://i.ibb.co/JWvXCgQT/image-cd1e86.png";

  const sendVerificationCode = useCallback(async (targetEmail) => {
    if (!targetEmail) return;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setVerificationCode(code);
    try {
      await emailjs.send(
        APP_CONFIG.emailJS.serviceId,
        APP_CONFIG.emailJS.templateId,
        { to_email: targetEmail, code },
        APP_CONFIG.emailJS.publicKey
      );
    } catch (err) { console.error("Erreur EmailJS:", err); }
  }, []);

  useEffect(() => {
    const splashTimer = setTimeout(() => setIsSplashVisible(false), 3000);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCurrentStep("auth");
        setIsSessionVerified(false);
        localStorage.removeItem("isWistaVerified");
        hasSentCode.current = false;
        setProfileName("");
        setFullName("");
        return;
      }

      const userEmail = user.email || "";
      setEmail(userEmail);

      if (!isSessionVerified && !hasSentCode.current) {
        sendVerificationCode(userEmail);
        hasSentCode.current = true;
      }

      try {
        // RÉCUPÉRATION DES INFOS DANS FIRESTORE
        const q = query(collection(db, "Utilisateurs"), where("email", "==", userEmail));
        const querySnapshot = await getDocs(q);
        
        let dbBirthdate = null;
        let dbPhoto = null;

        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          dbBirthdate = userData.birthdate || null;
          dbPhoto = userData.photo || null;
          
          setBirthdate(dbBirthdate);
          setProfilePhotoUrl(dbPhoto);
          setProfileName(userData.profileName || "");
          setFullName(userData.fullName || "");
        }

        // LOGIQUE D'AFFICHAGE (Remise comme au début)
        if (!isSessionVerified) {
          setCurrentStep("emailVerification");
        } else if (!dbBirthdate) {
          setCurrentStep("birthdate");
        } else if (!dbPhoto) {
          setCurrentStep("profilePhoto");
        } else {
          setCurrentStep("home");
        }
      } catch (err) { console.error("Erreur data:", err); }
    });

    return () => { clearTimeout(splashTimer); unsubscribe(); };
  }, [sendVerificationCode, isSessionVerified]); // Nettoyage des dépendances pour éviter les boucles

  const handleBirthdateSubmitted = async (date) => {
    setBirthdate(date);
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const q = query(collection(db, "Utilisateurs"), where("email", "==", currentUser.email));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await setDoc(doc(db, "Utilisateurs", snap.docs[0].id), {
          birthdate: date,
        }, { merge: true });
      }
      setCurrentStep("profilePhoto");
    } catch (err) { console.error("Erreur sauvegarde anniversaire:", err); }
  };

  const handleProfilePhotoSubmitted = async (file) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    let finalPhotoUrl = profilePhotoUrl;
    if (file instanceof File) {
      finalPhotoUrl = await uploadToCloudinary(file, APP_CONFIG.cloudinary.folder);
    }
    try {
      const q = query(collection(db, "Utilisateurs"), where("email", "==", currentUser.email));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await setDoc(doc(db, "Utilisateurs", snap.docs[0].id), {
          photo: finalPhotoUrl,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      }
      setProfilePhotoUrl(finalPhotoUrl);
      setCurrentStep("home");
    } catch (err) { alert("Erreur sauvegarde."); }
  };

  if (isSplashVisible) {
    return (
      <div className="splash-screen">
        <div className="splash-content">
          <img src={LOGO_URL} alt="Wistagram Logo" className="splash-logo-premium" />
        </div>
        <div className="splash-footer"><p className="footer-from">from</p><span className="footer-brand">WISTAGRAM</span></div>
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case "auth": return <AuthForm onNext={(m) => setEmail(m)} />;
      case "emailVerification": return <EmailCodeForm email={email} generatedCode={verificationCode} onVerified={() => { setIsSessionVerified(true); localStorage.setItem("isWistaVerified", "true"); }} onResend={() => sendVerificationCode(email)} />;
      case "birthdate": return <BirthDateForm onSubmit={handleBirthdateSubmitted} />;
      case "profilePhoto": return <ProfilePhotoForm onPhotoSubmit={handleProfilePhotoSubmitted} />;
      case "home": return (
        <HomePage 
          userEmail={email} 
          birthdate={birthdate} 
          profilePhoto={profilePhotoUrl} 
          userNameProp={profileName} 
          fullNameProp={fullName}   
          currentSection={homeSection} 
          onNavigate={setHomeSection} 
          onPhotoUpdate={handleProfilePhotoSubmitted} 
        />
      );
      default: return <AuthForm onNext={(m) => setEmail(m)} />;
    }
  };

  return <div className="app-main-container">{renderStep()}</div>;
}

export default App;