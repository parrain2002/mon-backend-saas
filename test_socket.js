// test_socket.js
const { io } = require("socket.io-client");

// !!! REMPLACER AVEC LE TOKEN RÉEL DU MEMBER !!!
const MEMBER_TOKEN = "VOTRE_TOKEN_JWT_DU_MEMBER_ICI";

// L'URL de votre serveur NestJS
const URL = "http://localhost:3000"; 
// Si vous avez un chemin de Gateway spécifique (ex: { path: "/notifs" })
// vous devrez l'ajouter ici: const URL = "http://localhost:3000", {path: "/notifs"};

const socket = io(URL, {
    extraHeaders: {
        Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjYsImVtYWlsIjoibmV3dXNlckB0ZXN0MjIuY29tIiwicm9sZSI6Ik1BTkFHRVIiLCJpYXQiOjE3NjQ4OTk5NTcsImV4cCI6MTc2NDkwMzU1N30.9i4MbopYoKvQMNRV78Fl0YoNQ0ZTWB_sEss2tnqBUac"
    }
});

socket.on("connect", () => {
  console.log("✅ Connexion réussie à Socket.IO ! ID:", socket.id);

  // Simuler l'authentification si votre Gateway le nécessite (voir votre handleConnection)
  // socket.emit('authenticate', { token: 'VOTRE_TOKEN_JWT' });
});

socket.on("newNotification", (data) => {
  console.log("🔔 Nouvelle Notification reçue :", data.message);
});

socket.on("connect_error", (err) => {
    console.error("❌ Erreur de connexion:", err.message);
});