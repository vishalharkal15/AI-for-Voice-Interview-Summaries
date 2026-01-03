import { Card } from './Card';
import '../styles/SummaryPanel.css';

interface SummaryPanelProps {
  summary?: string;
  isLoading?: boolean;
  isSpeaking?: boolean;
  isRealtime?: boolean;
}

export function SummaryPanel({ 
  summary = '',
  isLoading = false,
  isSpeaking = false,
  isRealtime = false
}: SummaryPanelProps) {
  
  const generateKeyPoints = (text: string): string[] => {
    if (!text) return [];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    return sentences.slice(0, 4);
  };

  const keyPoints = generateKeyPoints(summary);

  return (
    <Card className="summary-panel" title="Live Summary">
      <div className="summary-content">
        {isLoading ? (
          <p className="summary-text">Generating summary...</p>
        ) : summary ? (
          <>
            {isRealtime && (
              <div className="realtime-indicator">
                <span className="realtime-icon">⚡</span>
                <span className="realtime-text">Real-time summary updating...</span>
              </div>
            )}
            {isSpeaking && (
              <div className="speaking-indicator">
                <span className="speaker-icon">🔊</span>
                <span className="speaking-text">Speaking summary...</span>
              </div>
            )}
            <p className="summary-text">{summary}</p>
            
            {keyPoints.length > 0 && (
              <div className="key-points">
                <h4 className="key-points-title">Key Points</h4>
                <ul className="key-points-list">
                  {keyPoints.map((point, index) => (
                    <li key={index} className="key-point-item">
                      <span className="bullet">•</span>
                      {point.trim()}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="summary-text" style={{ color: '#94a3b8' }}>
            Stop recording to generate an AI summary of your interview practice session.
          </p>
        )}
      </div>
    </Card>
  );
}
