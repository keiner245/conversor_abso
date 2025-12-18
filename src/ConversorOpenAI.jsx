import { useState, useRef, useEffect } from 'react';

function ConversorOpenAI({ user, onLogout, onGoToAdmin, onGoToConversor }) {
  const [apiKey, setApiKey] = useState(localStorage.getItem('openai_api_key') || '');
  const [isRecording, setIsRecording] = useState(false);
  const [responseAudioUrl, setResponseAudioUrl] = useState('');
  const [conversation, setConversation] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    localStorage.setItem('openai_api_key', apiKey);
  }, [apiKey]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        transcribeAudio(blob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      alert('Error al acceder al micrófono: ' + error.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const transcribeAudio = async (blob) => {
    if (!apiKey) {
      alert('Por favor, ingresa tu API key de OpenAI.');
      return;
    }
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('file', blob, 'audio.wav');
    formData.append('model', 'whisper-1');

    try {
      const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Error en la transcripción: ' + response.statusText);
      }

      const data = await response.json();
      const userMessage = data.text;
      setConversation(prev => [...prev, { role: 'user', content: userMessage }]);
      generateResponse(userMessage);
    } catch (error) {
      alert('Error al transcribir: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateResponse = async (userMessage) => {
    if (!apiKey) return;

    const messages = [
      { role: 'system', content: 'Eres un asistente útil y conversacional.' },
      ...conversation,
      { role: 'user', content: userMessage }
    ];

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: messages,
          max_tokens: 150,
        }),
      });

      if (!response.ok) {
        throw new Error('Error al generar respuesta: ' + response.statusText);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;
      setConversation(prev => [...prev, { role: 'assistant', content: aiResponse }]);
      generateSpeech(aiResponse);
    } catch (error) {
      alert('Error al generar respuesta: ' + error.message);
    }
  };

  const generateSpeech = async (text) => {
    if (!apiKey) return;

    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text,
          voice: 'alloy',
        }),
      });

      if (!response.ok) {
        throw new Error('Error al generar voz: ' + response.statusText);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setResponseAudioUrl(url);
    } catch (error) {
      alert('Error al generar voz: ' + error.message);
    }
  };

  const downloadAudio = () => {
    if (responseAudioUrl) {
      const a = document.createElement('a');
      a.href = responseAudioUrl;
      a.download = 'respuesta_openai.mp3';
      a.click();
    }
  };

  return (
    <div className="conversor-container">
      <header className="app-header">
        <h1>Conversor OpenAI TTS/STT</h1>
        <div className="user-info">
          <span>Bienvenido, {user.email}</span>
          <button onClick={onGoToConversor} className="conversor-button">Conversor Navegador</button>
          {user.role === 'admin' && (
            <button onClick={onGoToAdmin} className="admin-button">Gestión de Usuarios</button>
          )}
          <button onClick={onLogout} className="logout-button">Cerrar Sesión</button>
        </div>
      </header>

      <div className="section">
        <h2>Configuración</h2>
        <div className="input-group">
          <label htmlFor="apiKey">API Key de OpenAI</label>
          <input
            type="password"
            id="apiKey"
            placeholder="sk-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>
      </div>

      <div className="section">
        <h2>Conversación con OpenAI</h2>
        <button onClick={isRecording ? stopRecording : startRecording} className="action-button record-button">
          {isRecording ? 'Detener Grabación' : 'Iniciar Grabación'}
        </button>
        {isProcessing && <p>Procesando...</p>}
        <div className="conversation">
          {conversation.map((msg, index) => (
            <div key={index} className={`message ${msg.role}`}>
              <strong>{msg.role === 'user' ? 'Tú:' : 'AI:'}</strong> {msg.content}
            </div>
          ))}
        </div>
        {responseAudioUrl && (
          <div>
            <audio controls src={responseAudioUrl}></audio>
            <button onClick={downloadAudio} className="action-button">Descargar Audio</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ConversorOpenAI;