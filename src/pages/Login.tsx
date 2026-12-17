import { useIsAuthenticated, useMsal } from '@azure/msal-react'
import { Navigate } from 'react-router-dom'
import { DEV_AUTH } from '../auth/devAuth'
import { loginRequest } from '../auth/msalConfig'

export default function Login() {
  const { instance } = useMsal()
  const isAuthenticated = useIsAuthenticated()
  if (DEV_AUTH || isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="center">
      <div className="card login-card">
        <div className="brand-mark">🚚</div>
        <h1>RutaExpress</h1>
        <p>Plataforma de envíos de última milla</p>
        <button onClick={() => instance.loginRedirect(loginRequest)}>Iniciar sesión con Microsoft</button>
      </div>
    </div>
  )
}
