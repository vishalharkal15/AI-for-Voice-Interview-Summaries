import { Card } from './Card';
import '../styles/TranscriptPanel.css';

interface TranscriptMessage {
  id: string;
  text: string;
  timestamp: string;
  speaker: 'user' | 'assistant';
}

interface TranscriptPanelProps {
  messages?: TranscriptMessage[];
  isListening?: boolean;
}

export function TranscriptPanel({ messages = [], isListening = false }: TranscriptPanelProps) {
  return (
    <div className="transcript-panel">
      <div className="section-header">
        <h2>Live Interview Transcript</h2>
        {isListening && <span className="status-badge">Recording</span>}
      </div>
      <Card className="transcript-card">
        <div className="transcript-messages">
          {messages.length === 0 ? (
            <div className="empty-state">
              <p>Click "Start Recording" to begin your interview practice session.</p>
            </div>
          ) : (
            messages.map((message) => (
            <div key={message.id} className={`transcript-message ${message.speaker}`}>
              <div className="message-header">
                <span className="message-speaker">
                  {message.speaker === 'assistant' ? 'Interviewer' : 'You'}
                </span>
                <span className="message-time">{message.timestamp}</span>
              </div>
              <p className="message-text">{message.text}</p>
            </div>
          )))}
        </div>
      </Card>
    </div>
  );
}
