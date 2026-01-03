import { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { SummaryPanel } from './components/SummaryPanel';
import { FillerPanel } from './components/FillerPanel';
import { MetricsPanel } from './components/MetricsPanel';
import { Footer } from './components/Footer';
import { speak } from './tts/speaker';
import { getFiller } from './ai/fillerEngine';
import './App.css';
import './styles/Layout.css';

interface TranscriptMessage {
  id: string;
  text: string;
  timestamp: string;
  speaker: 'user' | 'assistant';
}

function App() {
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [summary, setSummary] = useState('');
  const [lastFillerPhrase, setLastFillerPhrase] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [lastFillerTime, setLastFillerTime] = useState(0);
  const [phraseCount, setPhraseCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [realtimeSummary, setRealtimeSummary] = useState('');
  
  const [metrics, setMetrics] = useState({
    fillerCount: 0,
    pauseCount: 0,
    averagePauseDuration: 0,
    speakingTime: 0,
    latency: 0,
    modelLoadTime: 0,
    isOffline: !navigator.onLine
  });

  const workerRef = useRef<Worker | null>(null);
  const recognitionRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const pauseCheckIntervalRef = useRef<any>(null);
  const summaryStartTimeRef = useRef<number>(0);

  useEffect(() => {
    const updateOnlineStatus = () => {
      setMetrics(prev => ({ ...prev, isOffline: !navigator.onLine }));
    };
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    const t0 = performance.now();
    workerRef.current = new Worker(
      new URL('./workers/ai.worker.ts', import.meta.url),
      { type: 'module' }
    );

    workerRef.current.onmessage = (event) => {
      const { type, payload } = event.data;
      
      switch (type) {
        case 'INITIALIZED':
          const modelLoadTime = performance.now() - t0;
          setMetrics(prev => ({ ...prev, modelLoadTime }));
          console.log(`✅ AI Worker initialized in ${modelLoadTime.toFixed(2)}ms`);
          break;
          
        case 'SUMMARY_RESULT':
          const latency = performance.now() - summaryStartTimeRef.current;
          console.log(`✅ Summary received in ${latency.toFixed(2)}ms:`, payload.summary);
          setSummary(payload.summary);
          setIsSummaryLoading(false);
          setMetrics(prev => ({ ...prev, latency }));
          break;
          
        case 'REALTIME_SUMMARY':
          console.log('📊 Real-time summary updated:', payload.summary);
          setRealtimeSummary(payload.summary);
          break;
          
        case 'FILLERS_DETECTED':
          setMetrics(prev => ({
            ...prev,
            fillerCount: prev.fillerCount + payload.count
          }));
          break;
          
        case 'PAUSE_DETECTED':
          setMetrics(prev => ({
            ...prev,
            pauseCount: prev.pauseCount + 1
          }));
          
          if (payload.isPaused && isListening) {
            const now = Date.now();
            if (now - lastFillerTime > 3000) {
              const context = messages.length > 3 ? 'continuation' : 'thinking';
              const fillerPhrase = getFiller(context);
              speak(fillerPhrase);
              setLastFillerPhrase(fillerPhrase);
              setPhraseCount(prev => prev + 1);
              setLastFillerTime(now);
              console.log('💬 Inserted contextual filler:', fillerPhrase);
            }
          }
          break;
          
        case 'PAUSE_METRICS':
          setMetrics(prev => ({
            ...prev,
            pauseCount: payload.count,
            averagePauseDuration: payload.averageDuration
          }));
          break;
          
        case 'ERROR':
          console.error('❌ Worker error:', payload.error);
          setIsSummaryLoading(false);
          alert('Error generating summary. Please try again.');
          break;
      }
    };

    workerRef.current.postMessage({ type: 'INITIALIZE' });

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        console.log('🎧 Speech detected');
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;
          
          if (event.results[i].isFinal) {
            const now = new Date();
            const timestamp = now.toLocaleTimeString('en-US', { hour12: false });
            
            console.log('📝 Final transcript:', transcript, '(confidence:', confidence, ')');
            
            if (transcript.trim().length > 0) {
              setMessages(prev => {
                const newMessage = {
                  id: Date.now().toString(),
                  text: transcript.trim(),
                  timestamp,
                  speaker: 'user' as const
                };
                
                const updatedMessages = [...prev, newMessage];
                
                // Trigger real-time summarization
                const fullText = updatedMessages.map(m => m.text).join(' ');
                if (fullText.length > 50) {
                  workerRef.current?.postMessage({
                    type: 'REALTIME_SUMMARIZE',
                    payload: { text: fullText }
                  });
                }
                
                return updatedMessages;
              });
              
              workerRef.current?.postMessage({
                type: 'DETECT_FILLERS',
                payload: { text: transcript }
              });
            }
          } else {
            console.log('🔄 Interim:', transcript);
          }
        }
        
        workerRef.current?.postMessage({ type: 'UPDATE_PAUSE' });
      };

      recognitionRef.current.onstart = () => {
        console.log('🎤 Recording started - speak now!');
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('❌ Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          console.log('⚠️ No speech detected - continuing to listen...');
        } else if (event.error === 'audio-capture') {
          alert('Microphone not accessible. Please check permissions.');
          setIsListening(false);
        } else if (event.error === 'not-allowed') {
          alert('Microphone permission denied. Please allow microphone access.');
          setIsListening(false);
        } else if (event.error === 'aborted') {
          console.log('⚠️ Recognition aborted');
        }
      };

      recognitionRef.current.onend = () => {
        console.log('🔴 Recognition ended');
        if (isListening) {
          console.log('🔄 Restarting recognition...');
          try {
            recognitionRef.current?.start();
          } catch (error) {
            console.error('❌ Error restarting:', error);
            setIsListening(false);
          }
        }
      };
    } else {
      console.error('❌ Speech recognition not supported');
      alert('Speech recognition is not supported. Please use Chrome or Edge browser.');
    }

    return () => {
      workerRef.current?.terminate();
      recognitionRef.current?.stop();
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      if (pauseCheckIntervalRef.current) {
        clearInterval(pauseCheckIntervalRef.current);
      }
    };
  }, [isListening, lastFillerTime]);

  useEffect(() => {
    if (isListening) {
      const interval = setInterval(() => {
        setMetrics(prev => ({
          ...prev,
          speakingTime: Date.now() - startTimeRef.current
        }));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isListening]);

  const startListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported. Use Chrome or Edge.');
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
      startTimeRef.current = Date.now();
      
      pauseCheckIntervalRef.current = setInterval(() => {
        workerRef.current?.postMessage({ type: 'UPDATE_PAUSE' });
      }, 500);
      
      console.log('✅ Speech recognition started');
    } catch (error: any) {
      console.error('❌ Failed to start:', error);
      if (error.message && error.message.includes('already started')) {
        recognitionRef.current.stop();
        setTimeout(() => startListening(), 100);
      } else {
        alert('Could not start recording. Check microphone permissions.');
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      
      if (pauseCheckIntervalRef.current) {
        clearInterval(pauseCheckIntervalRef.current);
      }
      
      console.log('🔴 Recording stopped');
      
      setTimeout(() => {
        setMessages(currentMessages => {
          console.log('📊 Messages count:', currentMessages.length);
          const fullTranscript = currentMessages.map(m => m.text).join(' ');
          console.log('📝 Transcript:', fullTranscript);
          
          if (fullTranscript && fullTranscript.trim().length > 0) {
            setIsSummaryLoading(true);
            summaryStartTimeRef.current = performance.now();
            console.log('📤 Sending to worker...');
            workerRef.current?.postMessage({
              type: 'SUMMARIZE',
              payload: { text: fullTranscript }
            });
          } else {
            console.warn('⚠️ No transcript available');
            alert('No speech detected. Please:\n1. Allow microphone access\n2. Speak clearly\n3. Click "Test Mic" to verify microphone works');
          }
          return currentMessages;
        });
      }, 500);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setSummary('');
    setRealtimeSummary('');
    setLastFillerPhrase('');
    setPhraseCount(0);
    setMetrics(prev => ({
      ...prev,
      fillerCount: 0,
      pauseCount: 0,
      averagePauseDuration: 0,
      speakingTime: 0,
      latency: 0
    }));
    workerRef.current?.postMessage({ type: 'RESET' });
    console.log('🔄 Reset complete');
  };

  const handleSpeak = () => {
    if (summary && summary.trim().length > 0) {
      setIsSpeaking(true);
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(summary);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      utterance.onstart = () => {
        console.log('🔊 Speaking...');
        setIsSpeaking(true);
      };
      
      utterance.onend = () => {
        console.log('✅ Finished speaking');
        setIsSpeaking(false);
      };
      
      utterance.onerror = (error) => {
        console.error('❌ Speech error:', error);
        setIsSpeaking(false);
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      alert('No summary available. Stop recording first.');
    }
  };

  const handleTestFiller = () => {
    const context = messages.length > 3 ? 'continuation' : 'thinking';
    const fillerPhrase = getFiller(context);
    speak(fillerPhrase);
    setLastFillerPhrase(fillerPhrase);
    setPhraseCount(prev => prev + 1);
    console.log('🧪 Test filler:', fillerPhrase);
  };

  const handleTestMicrophone = async () => {
    try {
      console.log('🎤 Testing microphone...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('✅ Microphone access granted!');
      console.log('🔊 Audio tracks:', stream.getAudioTracks());
      
      if (recognitionRef.current) {
        console.log('✅ Speech recognition available');
        alert('✅ Microphone working!\n\n1. Click "Start Recording"\n2. Speak clearly\n3. Watch transcript appear\n4. Click "Stop Recording" for summary');
      } else {
        alert('⚠️ Speech recognition not available.\n\nPlease use Chrome or Edge browser.');
      }
      
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('❌ Microphone test failed:', error);
      alert('❌ Microphone Access Denied!\n\nPlease:\n1. Click 🔒 in address bar\n2. Allow microphone\n3. Refresh page\n4. Try again');
    }
  };

  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const metricsData = [
    { label: 'Model Load Time', value: metrics.modelLoadTime.toFixed(2), unit: 'ms', status: 'good' as const },
    { label: 'Inference Time', value: metrics.latency.toFixed(2), unit: 'ms', status: 'good' as const },
    { label: 'Pause Detection', value: (metrics.averagePauseDuration / 1000).toFixed(2), unit: 'sec', status: 'good' as const },
    { label: 'Filler Words Detected', value: metrics.fillerCount.toString(), unit: '', status: metrics.fillerCount > 10 ? 'warning' as const : 'normal' as const },
    { label: 'Speaking Time', value: formatDuration(metrics.speakingTime), unit: '', status: 'normal' as const },
    { label: 'Pauses', value: metrics.pauseCount.toString(), unit: '', status: 'normal' as const },
  ];

  return (
    <div className="app">
      <Header />
      
      <main className="main-content">
        <div className="container">
          <div className="controls-bar">
            <button 
              onClick={isListening ? stopListening : startListening}
              className={`btn ${isListening ? 'btn-danger' : 'btn-primary'}`}
            >
              {isListening ? '⏹ Stop Recording' : '🎤 Start Recording'}
            </button>
            <button 
              onClick={handleReset} 
              disabled={isListening}
              className="btn btn-secondary"
            >
              🔄 Reset
            </button>
            <button 
              onClick={handleTestMicrophone}
              disabled={isListening}
              className="btn btn-success"
              title="Test microphone"
            >
              🎤 Test Mic
            </button>
            <button 
              onClick={handleSpeak} 
              disabled={!summary || isSpeaking}
              className="btn btn-info"
            >
              {isSpeaking ? '🔊 Speaking...' : '🔊 Speak Summary'}
            </button>
            <button 
              onClick={handleTestFiller}
              className="btn btn-purple"
            >
              💬 Test Filler
            </button>
          </div>

          <div className="layout-grid">
            <div className="right-column">
              <SummaryPanel 
                summary={summary || realtimeSummary} 
                isLoading={isSummaryLoading} 
                isSpeaking={isSpeaking}
                isRealtime={isListening && !summary && realtimeSummary.length > 0}
              />
              <FillerPanel lastPhrase={lastFillerPhrase} phraseCount={phraseCount} />
            </div>
          </div>
          
          <div className="metrics-section">
            <MetricsPanel metrics={metricsData} />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

export default App;
