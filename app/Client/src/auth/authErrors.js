// Messages renvoyés par le middleware Socket.IO du serveur (realtime.js) quand le token est refusé
const AUTH_SOCKET_ERRORS = ['Authentification requise.', 'Authentification invalide.', 'Utilisateur introuvable.']

// Indique si une erreur de connexion Socket.IO est due à un token refusé
export function isAuthSocketError(err) {
  return AUTH_SOCKET_ERRORS.includes(err?.message)
}
