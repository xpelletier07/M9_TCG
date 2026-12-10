import { createContext, useCallback, useContext, useEffect, useState } from 'react'

// Contexte global (React Context API) exposant l'état d'authentification à toute l'app
const AuthContext = createContext(null)

// Lit la date d'expiration (en ms) contenue dans le payload d'un JWT, ou null si illisible
function getTokenExpiration(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

// Un token est considéré valide s'il est présent, lisible et non expiré
function isTokenValid(token) {
  if (!token) return false
  const exp = getTokenExpiration(token)
  return exp !== null && exp > Date.now()
}

// Indique si une requête fetch envoyait un header "Authorization: Bearer ..."
function hasBearerHeader(input, init) {
  const headers = init?.headers ?? (input instanceof Request ? input.headers : null)
  if (!headers) return false
  const value = headers instanceof Headers
    ? headers.get('Authorization')
    : headers.Authorization ?? headers.authorization
  return typeof value === 'string' && value.startsWith('Bearer ')
}

// Vide les données d'authentification stockées dans le navigateur
function clearStoredAuth() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export function AuthProvider({ children }) {
  // L'état initial est lu depuis localStorage pour rester connecté après un refresh de page.
  // Un token expiré ou illisible est ignoré (et supprimé) pour forcer une reconnexion.
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('token')
    if (isTokenValid(stored)) return stored
    clearStoredAuth()
    return null
  })
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  // Appelé après un login/signup réussi : sauvegarde le token/user en localStorage et met à jour le state React
  function login(user, token) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setToken(token)
    setUser(user)
  }

  // Vide le localStorage et le state ; ProtectedRoute redirige ensuite vers /login
  // (useCallback : référence stable, utilisable dans les dépendances des useEffect)
  const logout = useCallback(() => {
    clearStoredAuth()
    setToken(null)
    setUser(null)
  }, [])

  // Déconnexion automatique au moment exact où le token expire
  useEffect(() => {
    if (!token) return
    const exp = getTokenExpiration(token)
    if (exp === null) return
    const timer = setTimeout(logout, Math.max(0, exp - Date.now()))
    return () => clearTimeout(timer)
  }, [token, logout])

  // Intercepte tous les fetch : si une requête authentifiée reçoit un 401
  // (token expiré, invalide ou JWT_SECRET changé), on déconnecte l'utilisateur
  useEffect(() => {
    const originalFetch = window.fetch
    window.fetch = async (input, init) => {
      const response = await originalFetch(input, init)
      if (response.status === 401 && hasBearerHeader(input, init)) {
        logout()
      }
      return response
    }
    return () => {
      window.fetch = originalFetch
    }
  }, [logout])

  // Met à jour les informations du user dans le state React et dans le localStorage
  function updateUser(updatedData) {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...updatedData }
      localStorage.setItem('user', JSON.stringify(merged))
      return merged
    })
  }

  return (
    // Fournit { user, token, login, logout, updateUser } à tous les descendants via useAuth()
    <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook pratique pour accéder à { user, token, login, logout } depuis n'importe quel composant
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider")
  }
  return context
}
