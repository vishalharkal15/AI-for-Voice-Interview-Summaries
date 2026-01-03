import { Card } from './Card';
import '../styles/MetricsPanel.css';

interface Metric {
  label: string;
  value: string;
  unit: string;
  status?: 'good' | 'warning' | 'normal';
}

interface MetricsPanelProps {
  metrics?: Metric[];
}

export function MetricsPanel({ metrics = [] }: MetricsPanelProps) {
  return (
    <div className="metrics-panel">
      <h2 className="metrics-title">Performance Metrics</h2>
      <div className="metrics-grid">
        {metrics.map((metric, index) => (
          <Card key={index} className="metric-card">
            <div className="metric-content">
              <span className="metric-label">{metric.label}</span>
              <div className="metric-value-wrapper">
                <span className={`metric-value ${metric.status || ''}`}>
                  {metric.value}
                </span>
                {metric.unit && <span className="metric-unit">{metric.unit}</span>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
