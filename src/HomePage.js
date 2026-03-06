import React, { useState, useEffect, useRef } from "react";
import { Home, Search, Bell, User, Video, MapPin, LogOut, ArrowLeft, Send, CheckCircle, Mic, Copy, Share, Pin, Info, Trash2, Reply, Phone, VideoOff, MicOff, X } from "lucide-react"; 
import MapComponent from "./MapComponent";
import SearchPage from "./SearchPage";
import EmojiPicker, { Categories, Theme } from 'emoji-picker-react';

// 🔥 IMPORT POUR LES DRAPEAUX
import Flags from 'country-flag-icons/react/3x2';

// 🔥 FIREBASE
import { collection, query, where, getDocs } from "firebase/firestore";
import { getAuth, signOut } from "firebase/auth";
import { db } from "./firebase";

// --- CONFIGURATION ---
const CLOUD_NAME = "DA31068QS";
const UPLOAD_PRESET = "unsigned_upload";
const OFFICIAL_LOGO_URL = "https://cdn-icons-png.flaticon.com/512/3670/3670254.png";
const GIPHY_API_KEY = "5viTOYNr0KG7IDioZ5STYOpYMv2amL9V"; 

const MOCK_CHATS = [
  { id: "off", profileName: "Wistagram Officiel", lastMsg: "Bienvenue sur Wistagram ! 🚀", time: "Maintenant", photo: OFFICIAL_LOGO_URL, verified: true, unread: true },
  { id: "1", profileName: "Léa Martin", lastMsg: "Tu as vu mon dernier live ?", time: "14:20", photo: "https://i.pravatar.cc/150?u=lea", verified: false, unread: false },
  { id: "2", profileName: "Thomas Durand", lastMsg: "Je t'attends sur la carte ! 📍", time: "Hier", photo: "https://i.pravatar.cc/150?u=thomas", verified: false, unread: false }
];

// --- COMPOSANT SIDEBAR BUTTON ---
const SidebarButton = ({ icon, label, active, onClick }) => (
  <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 15, padding: "12px", cursor: "pointer", borderRadius: 8, background: active ? "#fafafa" : "transparent", marginBottom: 5 }}>
    {icon} <span style={{ fontWeight: active ? "700" : "400" }}>{label}</span>
  </div>
);

export default function HomePage({ userEmail, profilePhoto, onNavigate, currentSection, onPhotoSubmit }) {
  const [uploading, setUploading] = useState(false);
  const [username, setUsername] = useState("");
  const [fullNameFromDB, setFullNameFromDB] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeChat, setActiveChat] = useState(null); 
  const [isDetailView, setIsDetailView] = useState(false); 
  const [chatMessages, setChatMessages] = useState({}); 

  const auth = getAuth();

  useEffect(() => {
    if (!userEmail) return;
    const fetchUserData = async () => {
      try {
        const q = query(collection(db, "Utilisateurs"), where("email", "==", userEmail));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const data = querySnapshot.docs[0].data();
          setUsername(data.profileName || userEmail.split("@")[0]);
          setFullNameFromDB(data.fullName || "");
        }
      } catch (error) { console.error(error); }
    };
    fetchUserData();
  }, [userEmail]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", UPLOAD_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: "POST", body: formData });
      const data = await res.json();
      if (data.secure_url) onPhotoSubmit(data.secure_url);
    } catch { console.error("Erreur upload"); }
    setUploading(false);
  };

  const safeNavigate = (page) => {
    setIsDetailView(false);
    if (page !== "profile") setSelectedUser(null); 
    onNavigate(page);
  };

  const displayData = selectedUser ? {
    name: selectedUser.profileName, full: selectedUser.fullName, photo: selectedUser.photo, isMe: false
  } : {
    name: username, full: fullNameFromDB, photo: profilePhoto, isMe: true
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: globalFontStyle, overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={sidebarStyle}>
        <div>
          <h2 style={logoStyle}>Wistagram</h2>
          <SidebarButton icon={<Home />} label="Accueil" active={currentSection === "feed" || currentSection === "home"} onClick={() => safeNavigate("feed")} />
          <SidebarButton icon={<Search />} label="Recherche" active={currentSection === "search"} onClick={() => safeNavigate("search")} />
          <SidebarButton icon={<Bell />} label="Notifications" active={currentSection === "notifications"} onClick={() => safeNavigate("notifications")} />
          <SidebarButton icon={<Video />} label="Live" active={currentSection === "live"} onClick={() => safeNavigate("live")} />
          <SidebarButton icon={<MapPin />} label="Localisation" active={currentSection === "localisation"} onClick={() => safeNavigate("localisation")} />
          <SidebarButton 
            icon={profilePhoto ? <img src={profilePhoto} alt="p" style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover" }} /> : <User size={24} />} 
            label="Profil" active={currentSection === "profile"} onClick={() => safeNavigate("profile")} 
          />
        </div>
        <div style={{ borderTop: "1px solid #eee", paddingTop: 20 }}>
          <button onClick={() => signOut(auth)} style={logoutButtonStyle}><LogOut size={18} /> Déconnexion</button>
        </div>
      </div>

      <div style={{ flex: 1, background: "#fff", overflowY: "auto", position: 'relative' }}>
        <input type="file" id="profilePhotoInput" style={{ display: "none" }} onChange={handleFileChange} />

        {(currentSection === "home" || currentSection === "feed") && (
          <WhatsAppInterface 
            activeChat={activeChat} 
            setActiveChat={setActiveChat} 
            isDetailView={isDetailView} 
            setIsDetailView={setIsDetailView}
            chatMessages={chatMessages}
            setChatMessages={setChatMessages}
          />
        )}

        {currentSection === "search" && (
          <div style={{ padding: 40 }}><SearchPage onUserClick={(u) => { setSelectedUser(u); onNavigate("profile"); }} /></div>
        )}

        {currentSection === "localisation" && <MapComponent profilePhoto={profilePhoto} username={username} />}

        {currentSection === "profile" && (
          <div style={{ maxWidth: 935, margin: "0 auto", padding: "40px 20px" }}>
            {selectedUser && <button onClick={() => safeNavigate("search")} style={{border:'none', background:'none', color:'#0095f6', cursor:'pointer', marginBottom: 20, display:'flex', alignItems:'center', gap:5}}><ArrowLeft size={18}/> Retour à la recherche</button>}
            <div style={{ display: "flex", gap: 70, alignItems: "center", marginBottom: 40 }}>
              <div onClick={() => !selectedUser && document.getElementById("profilePhotoInput").click()} style={profileCircleLarge}>
                {displayData.photo ? <img src={displayData.photo} style={{width:'100%', height:'100%', objectFit:'cover'}} alt="p" /> : <User size={80} color="#dbdbdb" />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 20 }}>
                  <h2 style={{ fontSize: 28, fontWeight: "300" }}>{displayData.name}</h2>
                  {displayData.isMe ? <button style={instaBtn}>Modifier le profil</button> : <button style={followBtn}>Suivre</button>}
                </div>
                <div style={{ display: "flex", gap: 40, marginBottom: 20 }}>
                  <span><strong>0</strong> publications</span>
                  <span><strong>0</strong> followers</span>
                  <span><strong>0</strong> suivi(e)s</span>
                </div>
                <div style={{ fontWeight: "600" }}>{displayData.full}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- SOUS-COMPOSANTS CHAT ---

const MessageMenu = ({ onEmoji, onClose, x, y }) => (
  <>
    <div onClick={onClose} style={overlayStyle} />
    <div style={{ ...menuContainerStyle, top: y, left: x }}>
      <div style={emojiRowStyle}>
        {['👍', '❤️', '😂', '😮', '😢', '🙏'].map(e => (
          <span key={e} style={{ cursor: 'pointer' }} onClick={() => onEmoji(e)}>{e}</span>
        ))}
        <div style={plusCircleStyle}>+</div>
      </div>
      <div style={{ padding: '5px 0' }}>
        <MenuItem icon={<Info size={18} />} label="Infos" />
        <MenuItem icon={<Reply size={18} />} label="Répondre" />
        <MenuItem icon={<Copy size={18} />} label="Copier" />
        <MenuItem icon={<Share size={18} />} label="Transférer" />
        <MenuItem icon={<Trash2 size={18} color="#ff4d4d" />} label="Supprimer" color="#ff4d4d" />
      </div>
    </div>
  </>
);

const MenuItem = ({ icon, label, color = "#333" }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 15, padding: '10px 20px', cursor: 'pointer', fontSize: 14, color }}>
    {icon} <span>{label}</span>
  </div>
);

function WhatsAppInterface({ activeChat, setActiveChat, isDetailView, setIsDetailView, chatMessages, setChatMessages }) {
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [pickerTab, setPickerTab] = useState("emoji"); 
  const [gifSearch, setGifSearch] = useState(""); 
  const [gifResults, setGifResults] = useState([]); 
  const [selectedMsgIndex, setSelectedMsgIndex] = useState(null);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const chatEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [callActive, setCallActive] = useState(false);
  const [callType, setCallType] = useState(null); 
  const [localStream, setLocalStream] = useState(null);
  const localVideoRef = useRef(null);

  useEffect(() => {
    if (isDetailView) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isDetailView]);

  const fetchTrendingGifs = async () => {
    try {
      const res = await fetch(`https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_API_KEY}&limit=20&rating=g`);
      const { data } = await res.json();
      if (data) setGifResults(data.map(g => g.images.fixed_height.url));
    } catch (err) { console.error("Erreur Giphy Trending", err); }
  };

  useEffect(() => {
    if (pickerTab === "gif" && gifSearch === "") {
      fetchTrendingGifs();
    }
  }, [pickerTab]);

  const searchGifs = async (query) => {
    setGifSearch(query);
    if (query.trim() === "") {
      fetchTrendingGifs();
      return;
    }
    if (query.length < 2) return;
    try {
      const res = await fetch(`https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${query}&limit=20&rating=g`);
      const { data } = await res.json();
      if (data) setGifResults(data.map(g => g.images.fixed_height.url));
    } catch (err) { console.error("Erreur Giphy", err); }
  };

  const handleSend = (content = text, type = "text") => {
    if (type === "text" && !content.trim()) return;
    const chatId = activeChat.id;
    const newMessage = { 
        text: type === "text" ? content : "", 
        gifUrl: type === "gif" ? content : null,
        sender: "me", 
        type, 
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), 
        reactions: [] 
    };
    setChatMessages(prev => ({ ...prev, [chatId]: [...(prev[chatId] || []), newMessage] }));
    if (type === "text") setText("");
    setShowEmojiPicker(false);
  };

  const addReaction = (index, emoji) => {
    const chatId = activeChat.id;
    const updated = [...(chatMessages[chatId] || [])];
    if (updated[index]) {
      updated[index].reactions = [emoji];
      setChatMessages({ ...chatMessages, [chatId]: updated });
    }
    setSelectedMsgIndex(null);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/ogg; codecs=opus" });
        const url = URL.createObjectURL(blob);
        setChatMessages(prev => ({
          ...prev, [activeChat.id]: [...(prev[activeChat.id] || []), { audioUrl: url, sender: "me", type: "audio", reactions: [] }]
        }));
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) { console.error("Micro non accessible", err); }
  };

  const stopRecording = () => { if (mediaRecorderRef.current) { mediaRecorderRef.current.stop(); setIsRecording(false); } };

  const initiateCall = async (type) => {
    setCallType(type);
    setCallActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: type === 'video',
        audio: true
      });
      setLocalStream(stream);
      if (type === 'video' && localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Erreur média:", err);
      setCallActive(false);
    }
  };

  const endCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    setLocalStream(null);
    setCallActive(false);
  };

  const openMenu = (e, index) => {
    e.preventDefault();
    setSelectedMsgIndex(index);
    setMenuPos({ x: e.clientX, y: e.clientY });
  };

  if (isDetailView && activeChat) {
    const history = chatMessages[activeChat.id] || [];
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "#efe7dd", position: 'relative' }}>
        {callActive && (
          <div style={callOverlayStyle}>
            <div style={callWindowStyle}>
              {callType === 'video' && (
                <video ref={localVideoRef} autoPlay muted playsInline style={localVideoStyle} />
              )}
              <img src={activeChat.photo} style={callAvatarStyle} alt="Avatar" />
              <h2 style={{ color: '#fff', marginTop: 20 }}>{activeChat.profileName}</h2>
              <p style={{ color: 'rgba(255,255,255,0.7)' }}>Appel {callType === 'video' ? 'vidéo' : 'audio'} en cours...</p>
              
              <div style={callControlsStyle}>
                <button style={callControlBtn}><MicOff size={24} color="#fff" /></button>
                <button onClick={endCall} style={{ ...callControlBtn, background: '#ff4d4d' }}><X size={28} color="#fff" /></button>
                <button style={callControlBtn}><VideoOff size={24} color="#fff" /></button>
              </div>
            </div>
          </div>
        )}

        <div style={chatHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 15, flex: 1 }}>
            <ArrowLeft style={{ cursor: "pointer" }} onClick={() => setIsDetailView(false)} />
            <img src={activeChat.photo} style={{ width: 35, height: 35, borderRadius: "50%", objectFit: 'cover' }} alt="u" />
            <span style={{ fontWeight: "700" }}>{activeChat.profileName}</span>
          </div>
          <div style={{ display: 'flex', gap: 20, paddingRight: 10 }}>
            <Video onClick={() => initiateCall('video')} style={{ cursor: 'pointer', color: '#555' }} size={22} />
            <Phone onClick={() => initiateCall('audio')} style={{ cursor: 'pointer', color: '#555' }} size={20} />
            <Info style={{ cursor: 'pointer', color: '#555' }} size={22} />
          </div>
        </div>
        
        <div style={{ flex: 1, padding: 20, overflowY: "auto", display: "flex", flexDirection: "column" }}>
          <div style={msgBubble}>{activeChat.lastMsg}</div>
          
          {history.map((m, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: m.sender === "me" ? 'flex-end' : 'flex-start', marginBottom: 15, position: 'relative' }}>
              <div style={m.sender === "me" ? myMsgBubble : msgBubble} onClick={(e) => openMenu(e, i)}>
                {m.type === "audio" ? (
                  <audio src={m.audioUrl} controls style={{height: 30}} />
                ) : m.type === "gif" ? (
                  <img src={m.gifUrl} alt="gif" style={{ borderRadius: 8, maxWidth: '200px' }} />
                ) : (
                  <span style={{ fontFamily: "'Noto Color Emoji', 'Segoe UI', sans-serif" }}>
                    {m.text.split(/(\s+)/).map((part, index) => {
                      const cleanPart = part.trim().toUpperCase();
                      const Flag = Flags[cleanPart];
                      if (Flag && cleanPart.length === 2) {
                        return <Flag key={index} title={part} style={{ width: '22px', margin: '0 2px', verticalAlign: 'middle', display: 'inline-block' }} />;
                      }
                      return part;
                    })}
                  </span>
                )}
                {m.reactions?.length > 0 && (
                   <div style={reactionBadge}>{m.reactions[0]}</div>
                )}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {selectedMsgIndex !== null && (
          <MessageMenu x={menuPos.x} y={menuPos.y} onClose={() => setSelectedMsgIndex(null)} onEmoji={(emoji) => addReaction(selectedMsgIndex, emoji)} />
        )}

        {showEmojiPicker && (
          <div style={{ position: 'absolute', bottom: 85, left: 20, zIndex: 2000 }}>
             <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }} onClick={() => setShowEmojiPicker(false)} />
             <div style={{ boxShadow: "0 12px 40px rgba(0,0,0,0.25)", borderRadius: '12px', background: '#fff', border: '1px solid #d1d1d1', overflow: 'hidden', width: 550, display: 'flex', flexDirection: 'column' }}>
                {pickerTab === "emoji" ? (
                  <EmojiPicker onEmojiClick={(d) => setText(t => t + d.emoji)} width="100%" height={480} theme={Theme.LIGHT} searchPlaceholder="Rechercher un emoji" skinTonesDisabled={true} previewConfig={{ showPreview: false }} />
                ) : (
                  <div style={{ height: 480, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '15px 15px 10px 15px' }}>
                      <input placeholder="Rechercher des GIF via GIPHY" value={gifSearch} onChange={(e) => searchGifs(e.target.value)} style={{ width: '100%', padding: '10px 15px', borderRadius: 20, border: '1px solid #e0e0e0', background: '#f6f6f6', outline: 'none' }} />
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0 15px 15px 15px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                          {gifResults.map((src, idx) => (
                             <img key={idx} src={src} style={{ width: '100%', borderRadius: 8, cursor: 'pointer', height:'120px', objectFit:'cover' }} onClick={() => handleSend(src, "gif")} alt="g" />
                          ))}
                      </div>
                    </div>
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid #eee', background: '#fcfcfc' }}>
                  <div style={{ textAlign: 'center', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <img src="https://raw.githubusercontent.com/Giphy/giphy-js/master/packages/react-components/static/poweredby.png" alt="GIPHY" style={{ width: '120px', margin: '0 auto' }} />
                  </div>
                  <div style={{ display: 'flex', padding: '10px 0', justifyContent: 'center', alignItems: 'center', gap: '40px' }}>
                    <div onClick={() => setPickerTab("emoji")} style={{ cursor: 'pointer', opacity: pickerTab === "emoji" ? 1 : 0.6 }}><span style={{fontSize: '22px'}}>😊</span></div>
                    <div onClick={() => setPickerTab("gif")} style={{ cursor: 'pointer', opacity: pickerTab === "gif" ? 1 : 0.6 }}><span style={{ fontSize: '15px', fontWeight: '800', color: '#555' }}>GIF</span></div>
                  </div>
                </div>
             </div>
          </div>
        )}

        <div style={whatsappInputArea}>
          <div style={whatsappInputWrapper}>
            <button style={actionIconBtn} onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
              <span style={{fontSize:22, cursor:'pointer'}}>😊</span>
            </button>
            <input placeholder={isRecording ? "Enregistrement..." : "Message"} style={whatsappInputStyle} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} />
            {text.trim() === "" && (
              <button onClick={isRecording ? stopRecording : startRecording} style={actionIconBtn}>
                <Mic size={22} color={isRecording ? "#ff4d4d" : "#8e8e8e"} />
              </button>
            )}
          </div>
          {text.trim() !== "" && (
            <button onClick={() => handleSend()} style={sendCircleBtn}><Send size={20} color="#fff" fill="#fff" /></button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <h1 style={{ fontSize: 22, fontWeight: "700", marginBottom: 20 }}>Messages</h1>
      {MOCK_CHATS.map(chat => (
        <div key={chat.id} onClick={() => { setActiveChat(chat); setIsDetailView(true); }} style={chatRow}>
          <div style={avatarCircle}>
            <img src={chat.photo} style={chat.id === "off" ? {width:"70%"} : {width:"100%", height:"100%", borderRadius:"50%", objectFit:'cover'}} alt="u" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: "700" }}>{chat.profileName} {chat.verified && <CheckCircle size={14} fill="#0095f6" color="#fff" />}</span>
              <span style={{ fontSize: 12, color: chat.unread ? "#0095f6" : "#8e8e8e" }}>{chat.time}</span>
            </div>
            <div style={{ color: "#8e8e8e", fontSize: 14 }}>{chat.lastMsg}</div>
          </div>
          {chat.unread && <div style={unreadDot} />}
        </div>
      ))}
    </div>
  );
}

// --- STYLES ---
const globalFontStyle = "'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const sidebarStyle = { width: 245, borderRight: "1px solid #dbdbdb", padding: "20px 12px", display: "flex", flexDirection: "column", justifyContent: "space-between" };
const logoStyle = { fontSize: 24, fontWeight: "800", fontStyle: "italic", marginBottom: 30, paddingLeft: 12 };
const logoutButtonStyle = { display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", color: "#333", width: "100%", padding: "10px" };
const chatRow = { display: "flex", gap: 12, padding: "12px", cursor: "pointer", alignItems: "center" };
const avatarCircle = { width: 56, height: 56, borderRadius: "50%", background: "#fafafa", border: "1px solid #efefef", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" };
const profileCircleLarge = { width: 150, height: 150, borderRadius: "50%", border: "1px solid #dbdbdb", overflow: "hidden", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" };
const unreadDot = { width: 8, height: 8, background: "#0095f6", borderRadius: "50%" };
const chatHeader = { padding: "14px 20px", borderBottom: "1px solid #dbdbdb", background: "#fff", display: "flex", alignItems: "center" };
const msgBubble = { alignSelf: "flex-start", background: "#fff", padding: "10px 14px", borderRadius: 12, maxWidth: "70%", fontSize: 14, boxShadow: "0 1px 1px rgba(0,0,0,0.1)", position: 'relative' };
const myMsgBubble = { alignSelf: "flex-end", background: "#dcf8c6", padding: "10px 14px", borderRadius: 12, maxWidth: "70%", fontSize: 14, boxShadow: "0 1px 1px rgba(0,0,0,0.1)", position: 'relative' };
const reactionBadge = { position: 'absolute', bottom: -12, right: 10, background: '#fff', borderRadius: 10, padding: '2px 4px', fontSize: 12, boxShadow: '0 2px 4px rgba(0,0,0,0.1)' };
const whatsappInputArea = { padding: "10px 15px", display: "flex", gap: 10, alignItems: "center", background: "#f0f2f5" };
const whatsappInputWrapper = { flex: 1, display: "flex", alignItems: "center", background: "#fff", borderRadius: 25, padding: "5px 12px" };
const whatsappInputStyle = { flex: 1, padding: "10px 8px", border: "none", outline: "none", fontSize: 15, background: "transparent", fontFamily: "'Noto Color Emoji', 'Segoe UI', sans-serif" };
const actionIconBtn = { border: "none", background: "none", cursor: "pointer", padding: "0 8px" };
const sendCircleBtn = { width: 45, height: 45, borderRadius: "50%", background: "#0095f6", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };
const instaBtn = { background: "#efefef", border: "none", borderRadius: 8, padding: "5px 15px", fontWeight: "600", cursor: "pointer" };
const followBtn = { background: "#0095f6", color: "#fff", border: "none", borderRadius: 8, padding: "5px 15px", fontWeight: "600", cursor: "pointer" };
const overlayStyle = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 999 };
const menuContainerStyle = { position: 'fixed', background: '#fff', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1000, width: 220, overflow: 'hidden' };
const emojiRowStyle = { display: 'flex', justifyContent: 'space-around', padding: '10px', background: '#f8f9fa', borderBottom: '1px solid #eee', fontSize: 20 };
const plusCircleStyle = { width: 28, height: 28, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#666', cursor: 'pointer' };
const callOverlayStyle = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: '#1a1a1a', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' };
const callWindowStyle = { textAlign: 'center', position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' };
const localVideoStyle = { position: 'absolute', top: 20, right: 20, width: 120, height: 180, borderRadius: 12, objectFit: 'cover', border: '2px solid #fff', zIndex: 10 };
const callAvatarStyle = { width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', border: '4px solid rgba(255,255,255,0.2)' };
const callControlsStyle = { position: 'absolute', bottom: 50, display: 'flex', gap: 25, alignItems: 'center' };
const callControlBtn = { width: 60, height: 60, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };