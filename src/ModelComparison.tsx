import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts";
import "./ModelComparison.css";

const API_URL = "http://https://breast-cancer-classifier-backend.onrender.com";

type ModelMetric = {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
};

export default function ModelComparison() {
  const [models, setModels] = useState<ModelMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${API_URL}/api/metrics`)
      .then((response) => setModels(response.data.models || []))
      .catch(() => setError("Could not load model metrics. Please check that the backend API is running."))
      .finally(() => setLoading(false));
  }, []);

  const chartData = models.map((item) => ({
    model: item.model,
    Accuracy: Number((item.accuracy * 100).toFixed(2)),
    Precision: Number((item.precision * 100).toFixed(2)),
    Recall: Number((item.recall * 100).toFixed(2)),
    "F1-score": Number((item.f1_score * 100).toFixed(2)),
  }));

  const bestModel = models.length
    ? models.reduce((best, current) => current.accuracy > best.accuracy ? current : best)
    : null;

  if (loading) return <section className="model-comparison"><p>Loading model metrics...</p></section>;
  if (error) return <section className="model-comparison"><p className="mc-error">{error}</p></section>;
  if (!models.length) return <section className="model-comparison"><p>No model metrics available.</p></section>;

  return (
    <section className="model-comparison">
      <div className="mc-heading">
        <div>
          <p className="mc-eyebrow">MACHINE LEARNING PERFORMANCE</p>
          <h2>Model Comparison</h2>
          <p>Compare Logistic Regression and KNN using four evaluation metrics.</p>
        </div>
        <span className="mc-count">{models.length} Models evaluated</span>
      </div>

      <div className="mc-summary-grid">
        {models.map((item) => (
          <article className="mc-summary-card" key={item.model}>
            <span className="mc-model-name">{item.model}</span>
            <strong>{(item.accuracy * 100).toFixed(2)}%</strong>
            <small>Accuracy</small>
            <div className="mc-mini-stats">
              <span>Precision <b>{(item.precision * 100).toFixed(2)}%</b></span>
              <span>Recall <b>{(item.recall * 100).toFixed(2)}%</b></span>
              <span>F1-score <b>{(item.f1_score * 100).toFixed(2)}%</b></span>
            </div>
          </article>
        ))}
      </div>

      <article className="mc-chart-card">
        <div className="mc-card-heading">
          <div>
            <h3>Performance Metrics</h3>
            <p>All values are displayed as percentages</p>
          </div>
        </div>
        <div className="mc-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 18, right: 18, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="model" />
              <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
              <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
              <Legend />
              <Bar dataKey="Accuracy" fill="#6475D9" radius={[5, 5, 0, 0]} />
              <Bar dataKey="Precision" fill="#159B83" radius={[5, 5, 0, 0]} />
              <Bar dataKey="Recall" fill="#E87979" radius={[5, 5, 0, 0]} />
              <Bar dataKey="F1-score" fill="#D6A64F" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="mc-insight-card">
        <h3>Model Performance Insight</h3>
        <p>
          <strong>{bestModel?.model}</strong> has the higher accuracy
          {" "}({((bestModel?.accuracy || 0) * 100).toFixed(2)}%) among the evaluated models.
          Compare precision, recall, and F1-score as well before selecting a model.
        </p>
        <small>These metrics describe performance on the evaluation data and do not guarantee clinical diagnostic accuracy.</small>
      </article>
    </section>
  );
}
