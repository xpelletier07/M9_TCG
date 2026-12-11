// Centralise l'URL de l'API pour ne pas la répéter dans chaque page
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
// Socket.IO se connecte à la racine : en production, on retire le préfixe /api ajouté pour Caddy
export const SOCKET_URL = API_BASE_URL.replace(/\/api$/, '')
