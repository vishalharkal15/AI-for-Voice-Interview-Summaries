interface FillerPanelProps {
  lastPhrase: string;
  phraseCount: number;
}

export function FillerPanel({ lastPhrase, phraseCount }: FillerPanelProps) {
  return (
    <div className="panel filler-panel">
      <h2>💬 Filler Phrase Playback</h2>
      <div className="filler-content">
        <div className="filler-stat">
          <span className="label">Last Phrase:</span>
          <span className="value">{lastPhrase || 'None'}</span>
        </div>
        <div className="filler-stat">
          <span className="label">Total Played:</span>
          <span className="value count">{phraseCount}</span>
        </div>
      </div>
    </div>
  );
}
