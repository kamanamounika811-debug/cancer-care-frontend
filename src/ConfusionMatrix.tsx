
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  Target,
  RefreshCw,
} from "lucide-react";
import "./ConfusionMatrix.css";

const API_URL = "http://https://breast-cancer-classifier-backend.onrender.com";

type MatrixResponse = {
  model: string;
  labels: string[];
  matrix: number[][];
};

export default function ConfusionMatrix() {
  const [data, setData] = useState<MatrixResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMatrix = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get<MatrixResponse>(
        `${API_URL}/api/confusion-matrix`
      );
      setData(response.data);
    } catch {
      setError("Backend server check cheyyandi. Confusion Matrix data load avvaledu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatrix();
  }, []);

  const stats = useMemo(() => {
    if (!data?.matrix || data.matrix.length < 2) return null;

    const tn = Number(data.matrix[0]?.[0] ?? 0);
    const fp = Number(data.matrix[0]?.[1] ?? 0);
    const fn = Number(data.matrix[1]?.[0] ?? 0);
    const tp = Number(data.matrix[1]?.[1] ?? 0);
    const total = tn + fp + fn + tp;

    const accuracy = total ? ((tn + tp) / total) * 100 : 0;
    const precision = tp + fp ? (tp / (tp + fp)) * 100 : 0;
    const recall = tp + fn ? (tp / (tp + fn)) * 100 : 0;
    const f1 =
      precision + recall
        ? (2 * precision * recall) / (precision + recall)
        : 0;

    return { tn, fp, fn, tp, total, accuracy, precision, recall, f1 };
  }, [data]);

  if (loading) {
    return (
      <div className="cm-page">
        <div className="cm-state-card">
          <div className="cm-loader" />
          <h2>Confusion Matrix Loading...</h2>
          <p>Please wait while model results load.</p>
        </div>
      </div>
    );
  }

  if (error || !data || !stats) {
    return (
      <div className="cm-page">
        <div className="cm-state-card">
          <div className="cm-state-icon">
            <AlertCircle size={25} />
          </div>
          <h2>Data Load Avvaledu</h2>
          <p>{error || "API response format correct ga ledhu."}</p>
          <button className="cm-retry-btn" onClick={loadMatrix}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  const labels = data.labels?.length >= 2
    ? data.labels
    : ["Benign", "Malignant"];

  const metricCards = [
    { label: "Accuracy", value: stats.accuracy, tone: "blue", icon: Target },
    { label: "Precision", value: stats.precision, tone: "pink", icon: CheckCircle2 },
    { label: "Recall", value: stats.recall, tone: "lavender", icon: Activity },
    { label: "F1 Score", value: stats.f1, tone: "mint", icon: CheckCircle2 },
  ];

  const cells = [
    { value: stats.tn, name: "True Negative", correct: true },
    { value: stats.fp, name: "False Positive", correct: false },
    { value: stats.fn, name: "False Negative", correct: false },
    { value: stats.tp, name: "True Positive", correct: true },
  ];

  return (
    <div className="cm-page">
      <div className="cm-heading-row">
        <div>
          <div className="cm-eyebrow">MODEL EVALUATION</div>
          <h1>Confusion Matrix</h1>
          <p className="cm-subtitle">
            Actual labels and predicted labels comparison.
          </p>
        </div>

        <div className="cm-model-pill">
          <span className="cm-status-dot" />
          {data.model}
        </div>
      </div>

      <div className="cm-metrics-grid">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <div className={`cm-metric-card ${metric.tone}`} key={metric.label}>
              <div className="cm-metric-top">
                <span>{metric.label}</span>
                <span className="cm-metric-icon">
                  <Icon size={18} />
                </span>
              </div>
              <div className="cm-metric-value">
                {metric.value.toFixed(2)}%
              </div>
              <div className="cm-metric-track">
                <div style={{ width: `${Math.min(metric.value, 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="cm-content-grid">
        <section className="cm-panel">
          <div className="cm-panel-heading">
            <div>
              <h2>Prediction Overview</h2>
              <p>Rows = Actual · Columns = Predicted</p>
            </div>
            <span className="cm-total-pill">
              {stats.total} Samples
            </span>
          </div>

          <div className="cm-matrix-wrap">
            <div className="cm-axis-y">ACTUAL LABEL</div>
            <div className="cm-matrix-main">
              <div className="cm-axis-x">PREDICTED LABEL</div>

              <div className="cm-col-labels">
                <span>{labels[0]}</span>
                <span>{labels[1]}</span>
              </div>

              <div className="cm-matrix-row">
                <div className="cm-row-label">{labels[0]}</div>
                {cells.slice(0, 2).map((cell) => (
                  <div
                    className={`cm-cell ${cell.correct ? "cm-correct" : "cm-incorrect"}`}
                    key={cell.name}
                  >
                    <span className="cm-cell-value">{cell.value}</span>
                    <span className="cm-cell-name">{cell.name}</span>
                  </div>
                ))}
              </div>

              <div className="cm-matrix-row">
                <div className="cm-row-label">{labels[1]}</div>
                {cells.slice(2, 4).map((cell) => (
                  <div
                    className={`cm-cell ${cell.correct ? "cm-correct" : "cm-incorrect"}`}
                    key={cell.name}
                  >
                    <span className="cm-cell-value">{cell.value}</span>
                    <span className="cm-cell-name">{cell.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="cm-legend">
            <span><i className="cm-legend-dot correct-dot" /> Correct Predictions</span>
            <span><i className="cm-legend-dot incorrect-dot" /> Incorrect Predictions</span>
          </div>
        </section>

        <section className="cm-panel cm-insights-panel">
          <div className="cm-panel-heading">
            <div>
              <h2>Model Insights</h2>
              <p>Performance summary</p>
            </div>
            <div className="cm-insight-icon">
              <Activity size={20} />
            </div>
          </div>

          <div className="cm-insight-highlight">
            <span>Correctly Classified</span>
            <strong>
              {stats.tn + stats.tp}
              <small> / {stats.total}</small>
            </strong>
            <p>{stats.accuracy.toFixed(2)}% of all samples</p>
          </div>

          <div className="cm-insight-list">
            <div className="cm-insight-item">
              <span className="cm-insight-bullet blue-bullet" />
              <div>
                <strong>{stats.tn} Benign Cases</strong>
                <p>Correct ga Benign ani identify chesindi.</p>
              </div>
            </div>

            <div className="cm-insight-item">
              <span className="cm-insight-bullet blue-bullet" />
              <div>
                <strong>{stats.tp} Malignant Cases</strong>
                <p>Correct ga Malignant ani identify chesindi.</p>
              </div>
            </div>

            <div className="cm-insight-item">
              <span className="cm-insight-bullet pink-bullet" />
              <div>
                <strong>{stats.fp + stats.fn} Incorrect Predictions</strong>
                <p>
                  {stats.fp} false positives and {stats.fn} false negatives.
                </p>
              </div>
            </div>
          </div>

          <div className="cm-note">
            <strong>Note:</strong> These are model evaluation results on a test
            dataset. This model is not a substitute for clinical diagnosis.
          </div>
        </section>
      </div>
    </div>
  );
}
