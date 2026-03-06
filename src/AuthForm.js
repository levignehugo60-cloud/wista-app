import React, { useState, useEffect } from "react";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  query, 
  where,
  runTransaction
} from "firebase/firestore";

// 🔹 Config Firebase
const firebaseConfig = {
  apiKey: "AIzaSyABeqqcRyXnEYsh1GEc22ftdUkIiqPGYfE",
  authDomain: "messagerie-caf0e.firebaseapp.com",
  projectId: "messagerie-caf0e",
  storageBucket: "messagerie-caf0e.appspot.com",
  messagingSenderId: "344899748425",
  appId: "1:344899748425:web:84759711368288b34ab598"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export default function AuthForm({ onNext }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [profileName, setProfileName] = useState("");

  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [profileStatus, setProfileStatus] = useState("");
  const [strength, setStrength] = useState(0);

  // --- LOGIQUE LOGIN GOOGLE ---
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onNext(result.user.email);
    } catch (err) {
      alert("Erreur Google : " + err.message);
    }
  };

  // --- LOGIQUE FORCE MOT DE PASSE ---
  useEffect(() => {
    let s = 0;
    if (password.length >= 6) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    setStrength(s);
  }, [password]);

  // --- VÉRIFICATION PSEUDO ---
  useEffect(() => {
    const checkPseudo = async () => {
      if (profileName.length < 3) {
        setProfileStatus("");
        return;
      }
      try {
        const q = query(collection(db, "Utilisateurs"), where("profileName", "==", profileName.trim().toLowerCase()));
        const snap = await getDocs(q);
        setProfileStatus(snap.empty ? "dispo" : "pris");
      } catch (e) { console.error(e); }
    };
    const delay = setTimeout(checkPseudo, 500);
    return () => clearTimeout(delay);
  }, [profileName]);

  // --- HANDLE SUBMIT ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEmailError("");

    if (!isLogin) {
      if (!acceptedTerms) {
        setError("Vous devez accepter les CGU et la Politique de confidentialité");
        return;
      }
      if (profileStatus === "pris") {
        setError("Pseudo déjà utilisé");
        return;
      }
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, identifier, password);
        onNext(identifier);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, identifier, password);
        const user = userCredential.user;

        const normalizedProfileName = profileName.trim().toLowerCase();
        const userRef = doc(db, "Utilisateurs", normalizedProfileName);

        await runTransaction(db, async (transaction) => {
          const userDoc = await transaction.get(userRef);
          if (userDoc.exists()) throw new Error("Pseudo déjà utilisé");
          transaction.set(userRef, {
            email: user.email,
            fullName,
            profileName: normalizedProfileName,
            createdAt: new Date()
          });
        });

        onNext(identifier);
      }
    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") setEmailError("E-mail déjà utilisé");
      else if (err.code === "auth/invalid-email") setEmailError("Format d'e-mail invalide");
      else if (err.code === "auth/weak-password") setError("Le mot de passe est trop faible");
      else if (err.message.includes("Pseudo déjà utilisé")) setError("Pseudo déjà utilisé");
      else setError("Erreur : " + err.message);
    }
  };

  const getLongContent = () => {
    if (showMoreInfo) return `1. Collecte des données de tiers : Wista permet aux utilisateurs d'importer leur carnet d'adresses.
2. Si vos coordonnées figurent dans le répertoire d'un membre, elles sont hachées (cryptées).
3. Nous utilisons ces données pour créer un graphe social et faciliter les connexions.
4. Votre numéro peut apparaître comme "connu" par un autre membre même sans compte.
5. Vous pouvez demander la suppression de ces données via notre portail de confidentialité.
6. L'annuaire Wista est mis à jour toutes les 24 heures pour garantir l'exactitude.
7. Nous ne vendons jamais ces listes de contacts à des régies publicitaires.
8. L'algorithme de suggestion utilise la proximité géographique et sociale.
9. En refusant l'accès, certaines fonctionnalités de découverte seront limitées.
10. Sécurité renforcée : aucun humain chez Wista n'a accès à vos numéros en clair.
11. Conformité totale avec les directives européennes sur la protection des données.
12. Fin de la section d'importation des coordonnées.`;

    if (showTerms) return `CONDITIONS GÉNÉRALES D'UTILISATION (CGU) - V1.2
ARTICLE 1 : ACCEPTATION DES CONDITIONS
En créant un compte, vous acceptez l'intégralité du présent contrat de service.
ARTICLE 2 : COMPORTEMENT DE L'UTILISATEUR
- Interdiction stricte de harcèlement, de discours haineux ou de spam.
- L'utilisateur est seul responsable du contenu qu'il publie ou partage.
- Toute usurpation d'identité entraînera la suppression immédiate du compte.
ARTICLE 3 : PROPRIÉTÉ INTELLECTUELLE
- Le logo Wista, le design et le code source sont la propriété exclusive de l'éditeur.
- Vous conservez vos droits sur vos messages, mais nous accordez une licence technique.
ARTICLE 4 : SÉCURITÉ DU COMPTE
- Votre mot de passe doit être complexe et ne doit jamais être partagé.
- Wista ne vous demandera jamais votre mot de passe par e-mail.
ARTICLE 5 : LIMITATION DE RESPONSABILITÉ
- Wista ne peut être tenu responsable des pannes de réseau ou de pertes de données.
- Le service est fourni "en l'état" sans garantie de disponibilité à 100%.
ARTICLE 6 : MODIFICATIONS DU SERVICE
- Nous nous réservons le droit de modifier ces conditions à tout moment.
- Vous serez informé par notification interne en cas de changement majeur.`;

    if (showPrivacy) return `POLITIQUE DE CONFIDENTIALITÉ (PRIVACY POLICY)
1. DONNÉES COLLECTÉES
Nous collectons votre e-mail, votre identifiant technique et vos métadonnées de connexion.
2. CHIFFREMENT DES MESSAGES
Tous les échanges privés sont protégés par un protocole de chiffrement de bout en bout.
3. UTILISATION DES COOKIES
Nous utilisons uniquement des cookies de session pour maintenir votre connexion active.
4. DURÉE DE CONSERVATION
Les messages sont conservés sur nos serveurs jusqu'à leur suppression par l'utilisateur.
Les journaux de connexion sont effacés automatiquement après 30 jours.
5. VOS DROITS (RGPD)
- Droit d'accès : vous pouvez demander une copie de vos données.
- Droit à l'oubli : suppression totale de votre compte sur simple clic.
- Droit à la portabilité : export de vos conversations au format JSON.
6. SÉCURITÉ DES INFRASTRUCTURES
Nos serveurs sont situés dans des datacenters sécurisés avec surveillance 24/7.
Nous effectuons des tests de pénétration trimestriels pour prévenir les hacks.`;
    return "";
  };

  if (showMoreInfo || showTerms || showPrivacy) {
    return (
      <div style={containerStyle}>
        <div style={{ ...formStyle, width: '380px' }}>
          <h2 style={{ textAlign:'center', marginBottom:'15px' }}>
            {showMoreInfo ? "Annuaire" : showTerms ? "Conditions" : "Privacité"}
          </h2>
          <div style={scrollTextStyle}>
            {getLongContent().split('\n').map((line,i) => <p key={i} style={{marginBottom:'12px', fontSize:'13px'}}>{line}</p>)}
          </div>
          <button onClick={() => { setShowMoreInfo(false); setShowTerms(false); setShowPrivacy(false) }} style={buttonStyle}>Fermer</button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1 style={titleStyle}>Wistagram 💬</h1>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h2 style={{textAlign:'center', fontSize:'20px', marginBottom:'15px'}}>{isLogin?"Connexion":"Inscription"}</h2>

        <div style={{width:'100%'}}>
          <input 
            type="text" 
            placeholder="E-mail" 
            value={identifier} 
            onChange={(e)=>setIdentifier(e.target.value)} 
            required 
            style={{...inputStyle, border: emailError ? "2px solid #ff4d4d" : "none"}}
          />
          {emailError && <p style={fieldErrorStyle}>{emailError}</p>}
        </div>

        <div style={{ position: "relative", width: "100%" }}>
          <input type={showPassword ? "text" : "password"} placeholder="Mot de passe" value={password} onChange={(e)=>setPassword(e.target.value)} required style={inputStyle}/>
          <span onClick={()=>setShowPassword(!showPassword)} style={{ position: "absolute", right: "15px", top: "12px", cursor: "pointer", fontSize: "18px" }}>{showPassword ? "👁️" : "🙈"}</span>
        </div>

        {!isLogin && password.length > 0 && (
          <div style={{ width: "100%", marginTop: "2px" }}>
            <div style={{ height: "4px", width: "100%", backgroundColor: "rgba(255,255,255,0.2)", borderRadius: "2px" }}>
              <div style={{ height: "100%", width: `${(strength / 4) * 100}%`, backgroundColor: strength < 2 ? "#ff4d4d" : strength < 4 ? "#ffad33" : "#4caf50", transition: "all 0.3s" }} />
            </div>
          </div>
        )}

        {!isLogin && (
          <>
            <input type="text" placeholder="Nom complet" value={fullName} onChange={(e)=>setFullName(e.target.value)} style={inputStyle} />
            <div style={{ position: "relative", width: "100%" }}>
              <input type="text" placeholder="Nom de profil" value={profileName} onChange={(e)=>setProfileName(e.target.value.trim().toLowerCase())} style={{...inputStyle, border: profileStatus === "pris" ? "2px solid #ff4d4d" : "none"}}/>
              {profileStatus === "dispo" && <span style={{ position: "absolute", right: "15px", top: "12px", color: "#4caf50" }}>✅</span>}
            </div>
          </>
        )}

        {error && <p style={errorTextStyle}>{error}</p>}

        {!isLogin && (
          <div style={legalTextStyle}>
            <p>Tiers importateurs : <span style={linkStyle} onClick={()=>setShowMoreInfo(true)}>En savoir plus</span>.</p>
            <div style={{display:'flex', alignItems:'flex-start', justifyContent:'center', gap:'10px', marginTop:'10px'}}>
              <input type="checkbox" checked={acceptedTerms} onChange={(e)=>setAcceptedTerms(e.target.checked)} style={{cursor:'pointer'}}/>
              <label style={{fontSize:'12px'}}>J'accepte les <span style={linkStyle} onClick={()=>setShowTerms(true)}>CGU</span> et la <span style={linkStyle} onClick={()=>setShowPrivacy(true)}>Politique</span>.</label>
            </div>
          </div>
        )}

        <button type="submit" style={{...buttonStyle, opacity:(!isLogin && !acceptedTerms) ? 0.5 : 1}} disabled={!isLogin && !acceptedTerms}>
          {isLogin?"Connexion":"S'inscrire"}
        </button>

        {isLogin && (
          <>
            <div style={separatorStyle}><div style={lineStyle}></div><span style={{margin:"0 10px"}}>OU</span><div style={lineStyle}></div></div>
            <button type="button" onClick={handleGoogleLogin} style={googleButtonStyle}>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" style={{width:'18px', marginRight:'10px'}}/>Google
            </button>
          </>
        )}

        <p onClick={()=>{setIsLogin(!isLogin); setEmailError(""); setError("");}} style={switchTextStyle}>{isLogin?"Pas de compte ? S'inscrire":"Déjà un compte ? Connexion"}</p>
      </form>
    </div>
  );
}

// 🔹 STYLES
const containerStyle = { height: "100vh", width: "100vw", display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column", color: "#fff", fontFamily: "sans-serif", margin: 0, overflow: "hidden", background: `radial-gradient(circle at top left, #FFF6A5 0%, #F7E96A 20%, #CDE7A0 45%, rgba(205,231,160,0.6) 60%, transparent 75%), linear-gradient(90deg, #CFE58C 0%, #9ED9B5 35%, #6FD3C6 60%, #3BBCE3 100%)` }; 
const titleStyle = { marginBottom: 20, fontSize: "40px", fontWeight: "bold", textShadow: "2px 2px 10px rgba(0,0,0,0.25)" }; 
const formStyle = { display: "flex", flexDirection: "column", gap: "10px", backgroundColor: "rgba(255, 255, 255, 0.15)", padding: "30px", borderRadius: "16px", width: "350px", color: "#fff", boxShadow: "0 8px 20px rgba(0,0,0,0.25)", backdropFilter: "blur(12px)", border: "1px solid rgba(255, 255, 255, 0.15)" }; 
const inputStyle = { padding: "14px", borderRadius: "8px", border: "none", outline: "none", fontSize: "16px", color: "#333", width: "100%", boxSizing: "border-box" }; 
const buttonStyle = { backgroundColor: "#fff", color: "#3BBCE3", border: "none", borderRadius: "8px", padding: "14px", fontWeight: "bold", cursor: "pointer", fontSize: "18px", marginTop: "10px" }; 
const googleButtonStyle = { display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#fff", color: "#444", border: "none", borderRadius: "8px", padding: "12px", fontWeight: "bold", cursor: "pointer", fontSize: "16px", marginBottom: "5px" }; 
const linkStyle = { fontWeight: "bold", cursor: "pointer", textDecoration: "underline" }; 
const scrollTextStyle = { fontSize: "13px", lineHeight: "1.5", backgroundColor: "rgba(255,255,255,0.1)", padding: "15px", borderRadius: "10px", maxHeight: "250px", overflowY: "auto", marginBottom: "15px", color: "#fff", textAlign: "left" }; 
const separatorStyle = { display: "flex", alignItems: "center", margin: "10px 0", color: "#fff" }; 
const lineStyle = { flex: 1, height: "1px", backgroundColor: "rgba(255,255,255,0.4)" }; 
const switchTextStyle = { textAlign: "center", color: "#fff", cursor: "pointer", marginTop: "15px", textDecoration: "underline", fontSize: "15px" }; 
const legalTextStyle = { fontSize: "13px", color: "#fff", textAlign: "center", lineHeight: "1.4" }; 
const errorTextStyle = { color: "#ff4d4d", fontSize: "14px", fontWeight: "bold", textAlign: "center", marginTop: "2px" }; 
const fieldErrorStyle = { color: "#ff4d4d", fontSize: "12px", fontWeight: "bold", marginTop: "2px", textAlign: "left" };