// SmartMirror.jsx
import React, { useState, useEffect, useRef } from 'react';
import './SmartMirror.css';

const SmartMirror = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isListening, setIsListening] = useState(false);
  const [motivationalMessage, setMotivationalMessage] = useState("¡Te ves increíble!");
  const [subMessage, setSubMessage] = useState("¡Gracias!");
  const [userPresent, setUserPresent] = useState(false);
  const [weather, setWeather] = useState({
    temp: '22°',
    high: '26°',
    low: '18°',
    condition: 'sunny-cloudy'
  });
  
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Pasear al perro', completed: false },
    { id: 2, text: 'Comprar víveres', completed: false },
    { id: 3, text: 'Leer un libro', completed: false }
  ]);

  const [theme, setTheme] = useState('rose'); // rose, gray, beige
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);

  // Temas de color
  const themes = {
    rose: {
      background: 'linear-gradient(135deg, #f4a6a0 0%, #e8948a 50%, #d4827a 100%)',
      frameColor: '#c17b6a',
      mirrorBg: 'rgba(139, 100, 87, 0.15)',
      textPrimary: '#ffffff',
      textSecondary: 'rgba(255, 255, 255, 0.8)',
      accent: '#ff6b6b'
    },
    gray: {
      background: 'linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 50%, #b8b8b8 100%)',
      frameColor: '#999999',
      mirrorBg: 'rgba(100, 100, 100, 0.15)',
      textPrimary: '#ffffff',
      textSecondary: 'rgba(255, 255, 255, 0.8)',
      accent: '#6c7b8a'
    },
    beige: {
      background: 'linear-gradient(135deg, #f0e6d2 0%, #e8dcc0 50%, #d9c7a8 100%)',
      frameColor: '#b5a688',
      mirrorBg: 'rgba(120, 110, 90, 0.15)',
      textPrimary: '#ffffff',
      textSecondary: 'rgba(255, 255, 255, 0.8)',
      accent: '#d4a574'
    }
  };

  // Actualizar hora cada segundo
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Inicializar cámara
  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: 1280, 
            height: 720,
            facingMode: 'user'
          } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
      }
    };
    initCamera();
  }, []);

  // Configurar reconocimiento de voz
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'es-ES';
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        handleVoiceCommand(transcript);
      };
      
      recognitionRef.current = recognition;
    }
  }, []);

  // Manejar comandos de voz
  const handleVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('tarea') && lowerCommand.includes('completar')) {
      completeFirstTask();
    } else if (lowerCommand.includes('cambiar tema')) {
      changeTheme();
    } else if (lowerCommand.includes('hola') || lowerCommand.includes('buenos días')) {
      setMotivationalMessage('¡Hola! Te ves radiante');
      setSubMessage('¡Que tengas un día increíble!');
    } else {
      // Respuesta genérica motivacional
      const responses = [
        { main: '¡Eres increíble!', sub: 'Sigue brillando así' },
        { main: '¡Te ves fantástico!', sub: 'Tu energía es contagiosa' },
        { main: '¡Qué día tan hermoso!', sub: 'Perfecto para nuevas aventuras' }
      ];
      const random = responses[Math.floor(Math.random() * responses.length)];
      setMotivationalMessage(random.main);
      setSubMessage(random.sub);
    }
  };

  // Cambiar tema
  const changeTheme = () => {
    const themeKeys = Object.keys(themes);
    const currentIndex = themeKeys.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themeKeys.length;
    setTheme(themeKeys[nextIndex]);
  };

  // Completar primera tarea pendiente
  const completeFirstTask = () => {
    setTasks(prevTasks => {
      const updatedTasks = [...prevTasks];
      const firstIncomplete = updatedTasks.find(task => !task.completed);
      if (firstIncomplete) {
        firstIncomplete.completed = true;
        setMotivationalMessage('¡Excelente trabajo!');
        setSubMessage('Tarea completada con éxito');
      }
      return updatedTasks;
    });
  };

  // Alternar completado de tarea
  const toggleTask = (taskId) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // Iniciar reconocimiento de voz
  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  // Formatear fecha
  const formatDate = (date) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
  };

  // Icono del clima
  const WeatherIcon = ({ condition }) => (
    <div className="weather-icon">
      <div className="sun"></div>
      <div className="cloud"></div>
    </div>
  );

  const currentTheme = themes[theme];

  return (
    <div 
      className="smart-mirror-container"
      style={{ background: currentTheme.background }}
    >
      {/* Video de cámara (oculto, solo para detección) */}
      <video 
        ref={videoRef} 
        autoPlay 
        muted 
        playsInline
        className="camera-video"
      />
      
      {/* Marco del espejo */}
      <div 
        className="mirror-frame"
        style={{ 
          borderColor: currentTheme.frameColor,
          boxShadow: `0 0 30px rgba(0,0,0,0.2), inset 0 0 0 3px ${currentTheme.frameColor}`
        }}
      >
        {/* Superficie del espejo */}
        <div 
          className="mirror-surface"
          style={{ backgroundColor: currentTheme.mirrorBg }}
        >
          
          {/* Widget de Tiempo */}
          <div className="time-widget" style={{ color: currentTheme.textPrimary }}>
            <div className="time-display">
              {currentTime.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
              })}
            </div>
            <div className="date-display" style={{ color: currentTheme.textSecondary }}>
              {formatDate(currentTime)}
            </div>
          </div>

          {/* Widget del Clima */}
          <div className="weather-widget" style={{ color: currentTheme.textPrimary }}>
            <WeatherIcon condition={weather.condition} />
            <div className="temperature-main">{weather.temp}</div>
            <div className="temperature-range" style={{ color: currentTheme.textSecondary }}>
              {weather.low}/{weather.high}
            </div>
          </div>

          {/* Mensaje Motivacional */}
          <div className="motivational-section" style={{ color: currentTheme.textPrimary }}>
            <div className="main-message">{motivationalMessage}</div>
            <div className="sub-message" style={{ color: currentTheme.textSecondary }}>
              {subMessage}
            </div>
          </div>

          {/* Lista de Tareas */}
          <div className="tasks-section">
            <div className="tasks-title" style={{ color: currentTheme.textPrimary }}>
              Para Hacer
            </div>
            <div className="tasks-list">
              {tasks.map(task => (
                <div 
                  key={task.id} 
                  className="task-item"
                  onClick={() => toggleTask(task.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={`task-checkbox ${task.completed ? 'completed' : ''}`}>
                    {task.completed && <div className="checkmark">✓</div>}
                  </div>
                  <span 
                    className={`task-text ${task.completed ? 'completed' : ''}`}
                    style={{ 
                      color: task.completed ? currentTheme.textSecondary : currentTheme.textPrimary,
                      textDecoration: task.completed ? 'line-through' : 'none'
                    }}
                  >
                    {task.text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Indicador de Voz */}
          <div className="voice-indicator">
            <button 
              className={`voice-button ${isListening ? 'listening' : ''}`}
              onClick={startListening}
              style={{ 
                backgroundColor: isListening ? currentTheme.accent : currentTheme.textSecondary 
              }}
            >
              {isListening ? (
                <div className="listening-animation">
                  <div className="wave"></div>
                  <div className="wave"></div>
                  <div className="wave"></div>
                </div>
              ) : (
                'Hola'
              )}
            </button>
          </div>

          {/* Controles de Tema */}
          <div className="theme-controls">
            <button 
              className="theme-button"
              onClick={changeTheme}
              style={{ 
                backgroundColor: currentTheme.textSecondary,
                color: currentTheme.background 
              }}
            >
              Tema
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartMirror;
