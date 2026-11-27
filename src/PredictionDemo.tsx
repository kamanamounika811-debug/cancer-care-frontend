
import { useState } from 'react';
import axios from 'axios';
import { Activity, RotateCcw, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import './PredictionDemo.css';

const API_URL = 'http://https://breast-cancer-classifier-backend.onrender.com';

const initialFeatures: Record<string, number> = {
  mean_radius: 14.0,
  mean_texture: 19.0,
  mean_perimeter: 90.0,
  mean_area: 600.0,
  mean_smoothness: 0.1,
  mean_compactness: 0.1,
  mean_concavity: 0.08,
  mean_concave_points: 0.04,
  mean_symmetry: 0.18,
  mean_fractal_dimension: 0.06,
  radius_error: 0.3,
  texture_error: 1.2,
  perimeter_error: 2.1,
  area_error: 25.0,
  smoothness_error: 0.007,
  compactness_error: 0.025,
  concavity_error: 0.03,
  concave_points_error: 0.01,
  symmetry_error: 0.02,
  fractal_dimension_error: 0.003,
  worst_radius: 16.0,
  worst_texture: 25.0,
  worst_perimeter: 105.0,
  worst_area: 800.0,
  worst_smoothness: 0.13,
  worst_compactness: 0.25,
  worst_concavity: 0.25,
  worst_concave_points: 0.1,
  worst_symmetry: 0.28,
  worst_fractal_dimension: 0.08,
};

const featureGroups = [
  {
    title: 'Mean Features',
    description: 'Average measurements of the cell nucleus',
    features: [
      ['mean_radius', 'Mean Radius'],
      ['mean_texture', 'Mean Texture'],
      ['mean_perimeter', 'Mean Perimeter'],
      ['mean_area', 'Mean Area'],
      ['mean_smoothness', 'Mean Smoothness'],
      ['mean_compactness', 'Mean Compactness'],
      ['mean_concavity', 'Mean Concavity'],
      ['mean_concave_points', 'Mean Concave Points'],
      ['mean_symmetry', 'Mean Symmetry'],
      ['mean_fractal_dimension', 'Mean Fractal Dimension'],
    ],
  },
  {
    title: 'Standard Error Features',
    description: 'Measurement error values',
    features: [
      ['radius_error', 'Radius Error'],
      ['texture_error', 'Texture Error'],
      ['perimeter_error', 'Perimeter Error'],
      ['area_error', 'Area Error'],
      ['smoothness_error', 'Smoothness Error'],
      ['compactness_error', 'Compactness Error'],
      ['concavity_error', 'Concavity Error'],
      ['concave_points_error', 'Concave Points Error'],
      ['symmetry_error', 'Symmetry Error'],
      ['fractal_dimension_error', 'Fractal Dimension Error'],
    ],
  },
  {
    title: 'Worst Features',
    description: 'Largest or most significant measurements',
    features: [
      ['worst_radius', 'Worst Radius'],
      ['worst_texture', 'Worst Texture'],
      ['worst_perimeter', 'Worst Perimeter'],
      ['worst_area', 'Worst Area'],
      ['worst_smoothness', 'Worst Smoothness'],
      ['worst_compactness', 'Worst Compactness'],
      ['worst_concavity', 'Worst Concavity'],
      ['worst_concave_points', 'Worst Concave Points'],
      ['worst_symmetry', 'Worst Symmetry'],
      ['worst_fractal_dimension', 'Worst Fractal Dimension'],
    ],
  },
];

interface PredictionResult {
  model: string;
  prediction: string;
  diagnosis: string;
  disclaimer: string;
}

function PredictionDemo() {
  const [features, setFeatures] = useState(initialFeatures);
  const [model, setModel] = useState('Logistic Regression');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFeatureChange = (name: string, value: string) => {
    const numberValue = Number(value);

    setFeatures((previous) => ({
      ...previous,
      [name]: numberValue,
    }));

    setResult(null);
  };

  const resetFeatures = () => {
    setFeatures({ ...initialFeatures });
    setResult(null);
    setError('');
  };

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post<PredictionResult>(
        `${API_URL}/api/predict`,
        {
          model,
          feature_values: features,
        }
      );

      setResult(response.data);
    } catch (err: any) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === 'string'
          ? detail
          : detail?.message || 'Unable to get prediction. Please check the backend API.'
      );
    } finally {
      setLoading(false);
    }
  };

  const isBenign = result?.diagnosis === 'Benign';

  return (
    <div className="prediction-page">
      <div className="prediction-header">
        <div>
          <div className="prediction-eyebrow">
            <Sparkles size={16} />
            MACHINE LEARNING DEMO
          </div>
          <h1>Prediction Demo</h1>
          <p>
            Enter cell measurements and explore the prediction from your
            trained machine learning model.
          </p>
        </div>

        <div className="prediction-header-icon">
          <Activity size={30} />
        </div>
      </div>

      <div className="prediction-info">
        <div className="prediction-info-icon">
          <AlertCircle size={20} />
        </div>
        <div>
          <strong>Educational demonstration</strong>
          <p>
            The pre-filled values are sample inputs for exploring the model.
            This tool is not a medical diagnosis and must not be used for
            medical decisions.
          </p>
        </div>
      </div>

      <div className="prediction-controls">
        <div className="prediction-model-select">
          <label htmlFor="prediction-model">Select Machine Learning Model</label>
          <select
            id="prediction-model"
            value={model}
            onChange={(event) => {
              setModel(event.target.value);
              setResult(null);
            }}
          >
            <option value="Logistic Regression">Logistic Regression</option>
            <option value="KNN">K-Nearest Neighbors (KNN)</option>
          </select>
        </div>

        <button
          className="prediction-reset-button"
          onClick={resetFeatures}
          type="button"
        >
          <RotateCcw size={16} />
          Reset Sample Values
        </button>
      </div>

      <div className="prediction-section-heading">
        <div>
          <h2>Cell Feature Measurements</h2>
          <p>Enter values for all 30 required features.</p>
        </div>
        <span className="feature-count">30 Features</span>
      </div>

      <div className="prediction-feature-groups">
        {featureGroups.map((group) => (
          <section className="prediction-feature-card" key={group.title}>
            <div className="prediction-group-header">
              <div>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </div>
              <span>{group.features.length} values</span>
            </div>

            <div className="prediction-input-grid">
              {group.features.map(([key, label]) => (
                <div className="prediction-input-field" key={key}>
                  <label htmlFor={key}>{label}</label>
                  <input
                    id={key}
                    type="number"
                    min="0"
                    step="any"
                    value={features[key]}
                    onChange={(event) =>
                      handleFeatureChange(key, event.target.value)
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <button
        className="prediction-submit-button"
        onClick={handlePredict}
        disabled={loading}
        type="button"
      >
        {loading ? (
          <>
            <span className="prediction-spinner" />
            Generating Prediction...
          </>
        ) : (
          <>
            <Sparkles size={19} />
            Predict Diagnosis
          </>
        )}
      </button>

      {error && (
        <div className="prediction-error">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <section
          className={`prediction-result ${
            isBenign ? 'result-benign' : 'result-malignant'
          }`}
        >
          <div className="prediction-result-top">
            <div className="prediction-result-icon">
              <CheckCircle2 size={28} />
            </div>
            <div>
              <span className="prediction-result-label">
                MODEL PREDICTION
              </span>
              <h2>{result.diagnosis}</h2>
            </div>
          </div>

          <div className="prediction-result-details">
            <div>
              <span>Selected Model</span>
              <strong>{result.model}</strong>
            </div>
            <div>
              <span>Prediction Code</span>
              <strong>{result.prediction}</strong>
            </div>
          </div>

          <p className="prediction-result-disclaimer">
            {result.disclaimer}
          </p>
        </section>
      )}

      <p className="prediction-footer-note">
        CancerCare Analytics · Breast Cancer Cell Morphology Classifier
      </p>
    </div>
  );
}

export default PredictionDemo;
