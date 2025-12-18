import { useState, useEffect, useRef } from 'react';

function Conversor({ user, onLogout, onGoToAdmin, onGoToOpenAI }) {
  const [textToSpeak, setTextToSpeak] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Inicializar SpeechRecognition si está disponible
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'es-ES'; // Español, puedes cambiar a 'en-US' para inglés

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSpokenText(transcript);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleSpeak = () => {
    if ('speechSynthesis' in window && textToSpeak) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'es-ES'; // Español
      speechSynthesis.speak(utterance);
    } else {
      alert('La síntesis de voz no es soportada en este navegador.');
    }
  };

  const handleRecord = () => {
    if (recognitionRef.current) {
      if (isRecording) {
        recognitionRef.current.stop();
      } else {
        recognitionRef.current.start();
        setIsRecording(true);
      }
    } else {
      alert('El reconocimiento de voz no es soportado en este navegador.');
    }
  };

  return (
    <div className="conversor-container">
      <header className="app-header">
        <h1>Conversor TTS y STT</h1>
        <div className="user-info">
          <span>Bienvenido, {user.email}</span>
          <button onClick={onGoToOpenAI} className="openai-button">Conversor OpenAI</button>
          {user.role === 'admin' && (
            <button onClick={onGoToAdmin} className="admin-button">Gestión de Usuarios</button>
          )}
          <button onClick={onLogout} className="logout-button">Cerrar Sesión</button>
        </div>
      </header>

      <div className="section">
        <h2>Texto a Voz (TTS)</h2>
        <textarea
          value={textToSpeak}
          onChange={(e) => setTextToSpeak(e.target.value)}
          placeholder="Escribe el texto que quieres convertir a voz..."
          rows="4"
          className="text-area"
        />
        <button onClick={handleSpeak} className="action-button">Hablar</button>
      </div>

      <div className="section">
        <h2>Voz a Texto (STT)</h2>
        <button onClick={handleRecord} className="action-button record-button">
          {isRecording ? 'Detener Grabación' : 'Iniciar Grabación'}
        </button>
        <textarea
          value={spokenText}
          readOnly
          placeholder="El texto transcrito aparecerá aquí..."
          rows="4"
          className="text-area"
        />
      </div>
    </div>
  );
}

export default Conversor;