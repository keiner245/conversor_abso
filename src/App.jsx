import { useState, useEffect } from 'react'
import Login from './Login'
import Register from './Register'
import Conversor from './Conversor'
import ConversorOpenAI from './ConversorOpenAI'
import Admin from './Admin'
import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('login')
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    // Inicializar usuarios de ejemplo si no existen
    const users = JSON.parse(localStorage.getItem('users')) || []
    if (users.length === 0) {
      const exampleUser = { email: 'usuario@ejemplo.com', password: 'password123', role: 'admin' }
      localStorage.setItem('users', JSON.stringify([exampleUser]))
    }
  }, [])

  const handleLogin = (user) => {
    setCurrentUser(user)
    setCurrentPage('conversor')
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setCurrentPage('login')
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <Login onLogin={handleLogin} onGoToRegister={() => setCurrentPage('register')} />
      case 'register':
        return <Register onRegister={() => setCurrentPage('login')} />
      case 'conversor':
        return <Conversor user={currentUser} onLogout={handleLogout} onGoToAdmin={() => setCurrentPage('admin')} onGoToOpenAI={() => setCurrentPage('openai')} />
      case 'openai':
        return <ConversorOpenAI user={currentUser} onLogout={handleLogout} onGoToAdmin={() => setCurrentPage('admin')} onGoToConversor={() => setCurrentPage('conversor')} />
      case 'admin':
        return <Admin user={currentUser} onBack={() => setCurrentPage('conversor')} />
      default:
        return <Login onLogin={handleLogin} onGoToRegister={() => setCurrentPage('register')} />
    }
  }

  return (
    <>
      {renderPage()}
    </>
  )
}

export default App
