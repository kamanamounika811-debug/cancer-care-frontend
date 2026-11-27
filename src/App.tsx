
import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Activity,
  BarChart3,
  Brain,
  CheckCircle2,
  CircleHelp,
  Database,
  FileText,
  Grid2X2,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Microscope,
  RefreshCw,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts'
import './App.css'
import './DatasetExplorer.css'
import './PCAVisualization.css'
import ModelComparison from './ModelComparison'
import ConfusionMatrix from './ConfusionMatrix'
import PredictionDemo from './PredictionDemo'

const API_URL = 'http://https://breast-cancer-classifier-backend.onrender.com'

const datasetData = [
  { name: 'Benign', value: 357, color: '#168C83' },
  { name: 'Malignant', value: 212, color: '#E58B72' },
]

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Dataset Explorer', icon: Database },
  { name: 'PCA Visualization', icon: Microscope },
  { name: 'Model Comparison', icon: BarChart3 },
  { name: 'Confusion Matrix', icon: Grid2X2 },
  { name: 'Prediction Demo', icon: Brain },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [apiConnected, setApiConnected] = useState(false)
  const [checkingApi, setCheckingApi] = useState(true)
  const [mobileMenu, setMobileMenu] = useState(false)

  const [datasetResult, setDatasetResult] = useState<any>(null)
  const [datasetLoading, setDatasetLoading] = useState(false)
  const [datasetError, setDatasetError] = useState('')
  const [diagnosisFilter, setDiagnosisFilter] = useState('All')
  const [datasetSearch, setDatasetSearch] = useState('')
  const [featureGroup, setFeatureGroup] = useState('All')
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedRecord, setSelectedRecord] = useState<Record<string, any> | null>(null)

  const [pcaResult, setPcaResult] = useState<any>(null)
  const [pcaLoading, setPcaLoading] = useState(false)
  const [pcaError, setPcaError] = useState('')

  const checkBackend = async () => {
    setCheckingApi(true)

    try {
      await axios.get(API_URL, { timeout: 5000 })
      setApiConnected(true)
    } catch {
      setApiConnected(false)
    } finally {
      setCheckingApi(false)
    }
  }

  useEffect(() => {
    checkBackend()
  }, [])

  useEffect(() => {
    if (activePage !== 'Dataset Explorer') return

    const fetchDataset = async () => {
      setDatasetLoading(true)
      setDatasetError('')

      try {
        const response = await axios.get(`${API_URL}/api/dataset`, {
          params: {
            diagnosis: diagnosisFilter,
            limit: 569,
            search: datasetSearch,
          },
        })

        setDatasetResult(response.data)
      } catch {
        setDatasetError(
          'Unable to load dataset. Please check the backend connection.'
        )
      } finally {
        setDatasetLoading(false)
      }
    }

    fetchDataset()
  }, [activePage, diagnosisFilter, datasetSearch])

  useEffect(() => {
    if (activePage !== 'PCA Visualization') return

    const fetchPca = async () => {
      setPcaLoading(true)
      setPcaError('')

      try {
        const response = await axios.get(`${API_URL}/api/pca`)
        setPcaResult(response.data)
      } catch {
        setPcaError('Unable to load PCA data. Please check that the backend is running.')
      } finally {
        setPcaLoading(false)
      }
    }

    fetchPca()
  }, [activePage])

  const allColumns: string[] = datasetResult?.columns || []
  const allRows: Record<string, any>[] = datasetResult?.rows || []

  const visibleColumns = allColumns.filter((column) => {
    if (column === 'id' || column === 'diagnosis') return true
    if (featureGroup === 'All') return true
    if (featureGroup === 'Mean') return column.startsWith('mean_')
    if (featureGroup === 'Standard Error') return column.startsWith('se_')
    if (featureGroup === 'Worst') return column.startsWith('worst_')
    return true
  })

  const totalPages = Math.max(1, Math.ceil(allRows.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const paginatedRows = allRows.slice(startIndex, startIndex + pageSize)

  const pageDescriptions: Record<string, string> = {
    Dashboard: 'An overview of your breast cancer dataset and analysis.',
    'Dataset Explorer': 'Explore the Wisconsin Diagnostic Breast Cancer dataset.',
    'PCA Visualization':
      'Explore patterns in the dataset using Principal Component Analysis.',
    'Model Comparison': 'Compare machine learning model performance.',
    'Confusion Matrix': 'Review classification results for each model.',
    'Prediction Demo': 'Try a sample prediction using the trained classifier.',
  }

  return (
    <div className="app-shell">
      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="Close menu"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={25} />
          </div>

          <div>
            <h2>CancerCare</h2>
            <span>ANALYTICS PLATFORM</span>
          </div>

          <button
            className="close-menu"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={() => {
                  setActivePage(item.name)
                  setMobileMenu(false)
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {activePage === item.name && (
                  <span className="active-dot" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={19} />
            </div>
            <strong>Need help?</strong>
            <p>Learn more about this research project.</p>
            <button onClick={() => setActivePage('About Project')}>
              About project <span>→</span>
            </button>
          </div>

          <div className="sidebar-footer">
            <div className="footer-avatar">CC</div>
            <div>
              <strong>Research Workspace</strong>
              <span>Student Project</span>
            </div>
            <Settings size={18} />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <div
              className={`connection-pill ${
                apiConnected ? 'connected' : 'disconnected'
              }`}
            >
              <span className="connection-dot" />
              {checkingApi
                ? 'Checking API'
                : apiConnected
                  ? 'API Connected'
                  : 'API Offline'}
            </div>

            <button
              className="refresh-button"
              onClick={checkBackend}
              title="Check backend connection"
              aria-label="Refresh API status"
            >
              <RefreshCw size={17} />
            </button>

            <div className="profile-avatar">CC</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <Activity size={15} /> BREAST CANCER RESEARCH
              </div>

              <h1>
                {activePage === 'Dashboard'
                  ? 'Analytics Dashboard'
                  : activePage}
              </h1>

              <p>
                {pageDescriptions[activePage] ||
                  'Information about the CancerCare research project.'}
              </p>
            </div>

            <div className="date-chip">
              <ShieldCheck size={17} />
              Educational Research Project
            </div>
          </section>

          {activePage === 'Dashboard' ? (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon teal">
                      <Database size={21} />
                    </div>
                    <span className="stat-tag">WDBC Dataset</span>
                  </div>
                  <div className="stat-value">569</div>
                  <div className="stat-title">Total Samples</div>
                  <div className="stat-foot">
                    Patient records in dataset
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon green">
                      <ShieldCheck size={21} />
                    </div>
                    <span className="stat-tag">Class B</span>
                  </div>
                  <div className="stat-value">357</div>
                  <div className="stat-title">Benign Cases</div>
                  <div className="stat-foot">
                    Non-malignant samples
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon coral">
                      <Activity size={21} />
                    </div>
                    <span className="stat-tag">Class M</span>
                  </div>
                  <div className="stat-value">212</div>
                  <div className="stat-title">Malignant Cases</div>
                  <div className="stat-foot">
                    Malignant samples
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon purple">
                      <Brain size={21} />
                    </div>
                    <span className="stat-tag">Features</span>
                  </div>
                  <div className="stat-value">30</div>
                  <div className="stat-title">Input Features</div>
                  <div className="stat-foot">
                    Numerical cell measurements
                  </div>
                </div>
              </section>

              <section className="content-grid">
                <div className="panel distribution-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Dataset Distribution</h2>
                      <p>
                        Breakdown of benign and malignant samples
                      </p>
                    </div>
                    <span className="panel-menu">•••</span>
                  </div>

                  <div className="chart-area">
                    <div className="donut-chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={datasetData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius="67%"
                            outerRadius="90%"
                            paddingAngle={3}
                            stroke="none"
                          >
                            {datasetData.map((entry) => (
                              <Cell
                                key={entry.name}
                                fill={entry.color}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="chart-center">
                        <strong>569</strong>
                        <span>Total samples</span>
                      </div>
                    </div>

                    <div className="chart-legend">
                      {datasetData.map((item) => (
                        <div className="legend-item" key={item.name}>
                          <span
                            className="legend-dot"
                            style={{ background: item.color }}
                          />
                          <div className="legend-copy">
                            <strong>{item.name}</strong>
                            <span>{item.value} samples</span>
                          </div>
                          <strong className="legend-percent">
                            {((item.value / 569) * 100).toFixed(1)}%
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="panel overview-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Project Overview</h2>
                      <p>About this classification project</p>
                    </div>
                    <div className="overview-icon">
                      <Microscope size={20} />
                    </div>
                  </div>

                  <div className="overview-description">
                    This project explores machine learning techniques to
                    classify breast cancer cell samples using the Wisconsin
                    Diagnostic Breast Cancer dataset.
                  </div>

                  <div className="overview-list">
                    <div>
                      <span>Dataset</span>
                      <strong>WDBC</strong>
                    </div>
                    <div>
                      <span>Samples</span>
                      <strong>569 records</strong>
                    </div>
                    <div>
                      <span>Features</span>
                      <strong>30 numerical</strong>
                    </div>
                    <div>
                      <span>Models</span>
                      <strong>Logistic Regression, KNN</strong>
                    </div>
                  </div>
                </div>
              </section>

              <section className="bottom-grid">
                <div className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Explore Workspace</h2>
                      <p>Continue to a project section</p>
                    </div>
                  </div>

                  <div className="quick-links">
                    <button
                      onClick={() => setActivePage('Dataset Explorer')}
                    >
                      <Database size={19} />
                      <span>Explore Dataset</span>
                      <span className="quick-arrow">→</span>
                    </button>

                    <button
                      onClick={() => setActivePage('Model Comparison')}
                    >
                      <BarChart3 size={19} />
                      <span>Compare Models</span>
                      <span className="quick-arrow">→</span>
                    </button>

                    <button
                      onClick={() => setActivePage('Prediction Demo')}
                    >
                      <Brain size={19} />
                      <span>Try Prediction</span>
                      <span className="quick-arrow">→</span>
                    </button>
                  </div>
                </div>

                <div className="panel backend-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Backend Connection</h2>
                      <p>FastAPI service status</p>
                    </div>
                    <div
                      className={`backend-status-icon ${
                        apiConnected ? 'online' : 'offline'
                      }`}
                    >
                      {apiConnected ? (
                        <CheckCircle2 size={20} />
                      ) : (
                        <Activity size={20} />
                      )}
                    </div>
                  </div>

                  <div className="backend-url">{API_URL}</div>

                  <div
                    className={`backend-message ${
                      apiConnected ? 'success' : 'warning'
                    }`}
                  >
                    <span className="connection-dot" />
                    {checkingApi
                      ? 'Checking connection...'
                      : apiConnected
                        ? 'Backend is responding'
                        : 'Start the FastAPI server to connect'}
                  </div>
                </div>
              </section>
            </>
          ) : activePage === 'Dataset Explorer' ? (
            <section className="dataset-page">
              <div className="dataset-heading">
                <div>
                  <div className="dataset-eyebrow">WISCONSIN DIAGNOSTIC BREAST CANCER</div>
                  <h2>Dataset Explorer</h2>
                  <p>Explore patient records and all 30 numerical diagnostic features.</p>
                </div>
                <span className="dataset-badge"><Database size={15} /> WDBC · 569 records</span>
              </div>

              {datasetLoading && !datasetResult && (
                <div className="dataset-state">Loading dataset records...</div>
              )}
              {datasetError && <div className="dataset-error-box">{datasetError}</div>}

              {datasetResult && (
                <>
                  <div className="dataset-stats-grid">
                    <div className="dataset-stat-card">
                      <span className="dataset-stat-icon teal"><Database size={19} /></span>
                      <div className="dataset-stat-value">{datasetResult.total_samples}</div>
                      <div className="dataset-stat-label">Total samples</div>
                      <div className="dataset-stat-caption">Records in original dataset</div>
                    </div>
                    <div className="dataset-stat-card">
                      <span className="dataset-stat-icon purple"><Microscope size={19} /></span>
                      <div className="dataset-stat-value">{datasetResult.total_features}</div>
                      <div className="dataset-stat-label">Input features</div>
                      <div className="dataset-stat-caption">Numerical measurements</div>
                    </div>
                    <div className="dataset-stat-card">
                      <span className="dataset-stat-icon green"><ShieldCheck size={19} /></span>
                      <div className="dataset-stat-value">{datasetResult.diagnosis_counts.Benign}</div>
                      <div className="dataset-stat-label">Benign cases</div>
                      <div className="dataset-stat-caption">Class B</div>
                    </div>
                    <div className="dataset-stat-card">
                      <span className="dataset-stat-icon coral"><Activity size={19} /></span>
                      <div className="dataset-stat-value">{datasetResult.diagnosis_counts.Malignant}</div>
                      <div className="dataset-stat-label">Malignant cases</div>
                      <div className="dataset-stat-caption">Class M</div>
                    </div>
                  </div>

                  <div className="panel dataset-records-panel">
                    <div className="dataset-records-heading">
                      <div>
                        <h2>Patient records</h2>
                        <p>Search and filter records. Scroll horizontally to inspect every feature.</p>
                      </div>
                      <span className="dataset-record-count">{datasetResult.matching_records} matches</span>
                    </div>

                    <div className="dataset-filter-bar">
                      <div className="dataset-search-wrap">
                        <Database size={16} />
                        <input
                          type="text"
                          placeholder="Search by Patient ID..."
                          value={datasetSearch}
                          onChange={(event) => {
                            setDatasetSearch(event.target.value)
                            setCurrentPage(1)
                          }}
                        />
                        {datasetSearch && (
                          <button className="dataset-clear-search" onClick={() => setDatasetSearch('')} aria-label="Clear search">×</button>
                        )}
                      </div>

                      <select
                        aria-label="Filter by diagnosis"
                        value={diagnosisFilter}
                        onChange={(event) => {
                          setDiagnosisFilter(event.target.value)
                          setCurrentPage(1)
                        }}
                      >
                        <option value="All">All diagnoses</option>
                        <option value="Benign">Benign</option>
                        <option value="Malignant">Malignant</option>
                      </select>

                      <select
                        aria-label="Filter feature group"
                        value={featureGroup}
                        onChange={(event) => setFeatureGroup(event.target.value)}
                      >
                        <option value="All">All 30 features</option>
                        <option value="Mean">Mean features</option>
                        <option value="Standard Error">Standard error</option>
                        <option value="Worst">Worst features</option>
                      </select>

                      <select
                        aria-label="Records per page"
                        value={pageSize}
                        onChange={(event) => {
                          setPageSize(Number(event.target.value))
                          setCurrentPage(1)
                        }}
                      >
                        <option value={10}>10 rows</option>
                        <option value={25}>25 rows</option>
                        <option value={50}>50 rows</option>
                      </select>
                    </div>

                    {datasetLoading && <div className="dataset-inline-loading">Updating records...</div>}

                    <div className="dataset-table-meta">
                      <span>Showing {allRows.length === 0 ? 0 : startIndex + 1}–{Math.min(startIndex + pageSize, allRows.length)} of {allRows.length} loaded records</span>
                      <span>{Math.max(0, visibleColumns.length - 2)} measurement columns visible</span>
                    </div>

                    <div className="dataset-table-scroll">
                      <table className="dataset-table">
                        <thead>
                          <tr>
                            {visibleColumns.map((column) => (
                              <th key={column}>
                                {column === 'id' ? 'Patient ID' : column === 'diagnosis' ? 'Diagnosis' : column.replaceAll('_', ' ')}
                              </th>
                            ))}
                            <th className="dataset-action-heading">Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginatedRows.map((row, index) => (
                            <tr key={row.id || index}>
                              {visibleColumns.map((column) => (
                                <td key={column}>
                                  {column === 'diagnosis' ? (
                                    <span className={`dataset-diagnosis ${row[column] === 'B' ? 'is-benign' : 'is-malignant'}`}>
                                      <span />{row[column] === 'B' ? 'Benign' : 'Malignant'}
                                    </span>
                                  ) : typeof row[column] === 'number' ? row[column].toFixed(4) : row[column]}
                                </td>
                              ))}
                              <td><button className="dataset-view-button" onClick={() => setSelectedRecord(row)}>View details</button></td>
                            </tr>
                          ))}
                          {paginatedRows.length === 0 && (
                            <tr><td className="dataset-empty" colSpan={visibleColumns.length + 1}>No matching records found. Try changing your search or filters.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="dataset-pagination">
                      <span>Page {safeCurrentPage} of {totalPages}</span>
                      <div>
                        <button disabled={safeCurrentPage <= 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>Previous</button>
                        <button disabled={safeCurrentPage >= totalPages} onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}>Next</button>
                      </div>
                    </div>

                    <div className="dataset-api-note">
                      <CircleHelp size={15} /> The API currently loads up to 50 matching records at a time. The feature filter changes the displayed columns; all 30 features remain available under “All 30 features”.
                    </div>
                  </div>
                </>
              )}

              {selectedRecord && (
                <div className="dataset-modal-backdrop" onClick={() => setSelectedRecord(null)}>
                  <div className="dataset-detail-modal" role="dialog" aria-modal="true" aria-label="Patient record details" onClick={(event) => event.stopPropagation()}>
                    <div className="dataset-modal-heading">
                      <div>
                        <span>WDBC PATIENT RECORD</span>
                        <h2>Patient #{selectedRecord.id}</h2>
                      </div>
                      <button onClick={() => setSelectedRecord(null)} aria-label="Close details">×</button>
                    </div>
                    <div className="dataset-modal-diagnosis">
                      <span className={`dataset-diagnosis ${selectedRecord.diagnosis === 'B' ? 'is-benign' : 'is-malignant'}`}>
                        <span />{selectedRecord.diagnosis === 'B' ? 'Benign' : 'Malignant'}
                      </span>
                      <span>All available measurements</span>
                    </div>
                    <div className="dataset-detail-grid">
                      {allColumns.filter((column) => column !== 'id' && column !== 'diagnosis').map((column) => (
                        <div className="dataset-detail-item" key={column}>
                          <span>{column.replaceAll('_', ' ')}</span>
                          <strong>{typeof selectedRecord[column] === 'number' ? selectedRecord[column].toFixed(5) : selectedRecord[column]}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          ) : activePage === 'PCA Visualization' ? (
            <section className="pca-page">
              {pcaLoading && <div className="pca-state">Loading PCA visualization...</div>}
              {pcaError && <div className="pca-error">{pcaError}</div>}

              {pcaResult && (
                <>
                  <div className="pca-summary-grid">
                    <div className="pca-summary-card">
                      <span className="pca-summary-label">TOTAL SAMPLES</span>
                      <strong>{pcaResult.points?.length ?? 0}</strong>
                      <span className="pca-summary-note">Patient records plotted</span>
                    </div>
                    <div className="pca-summary-card pca-green-card">
                      <span className="pca-summary-label">PC1 VARIANCE</span>
                      <strong>{((pcaResult.explained_variance?.[0] ?? 0) * 100).toFixed(2)}%</strong>
                      <span className="pca-summary-note">First principal component</span>
                    </div>
                    <div className="pca-summary-card pca-indigo-card">
                      <span className="pca-summary-label">PC2 VARIANCE</span>
                      <strong>{((pcaResult.explained_variance?.[1] ?? 0) * 100).toFixed(2)}%</strong>
                      <span className="pca-summary-note">Second principal component</span>
                    </div>
                    <div className="pca-summary-card pca-coral-card">
                      <span className="pca-summary-label">TOTAL EXPLAINED</span>
                      <strong>{(((pcaResult.explained_variance?.[0] ?? 0) + (pcaResult.explained_variance?.[1] ?? 0)) * 100).toFixed(2)}%</strong>
                      <span className="pca-summary-note">Combined PC1 + PC2</span>
                    </div>
                  </div>

                  <div className="panel pca-chart-panel">
                    <div className="pca-heading">
                      <div>
                        <span className="pca-eyebrow">DIMENSIONALITY REDUCTION</span>
                        <h2>Patient Distribution — PC1 vs PC2</h2>
                        <p>Each dot represents one patient sample. Hover over a dot to view its patient ID and diagnosis.</p>
                      </div>
                      <span className="pca-chart-chip"><Microscope size={15} /> PCA ANALYSIS</span>
                    </div>

                    <div className="pca-legend">
                      <span><i className="pca-legend-dot benign-dot" /> Benign</span>
                      <span><i className="pca-legend-dot malignant-dot" /> Malignant</span>
                    </div>

                    <div className="pca-chart-wrap">
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 18, right: 24, bottom: 22, left: 12 }}>
                          <CartesianGrid stroke="#edf0f5" strokeDasharray="4 5" />
                          <XAxis
                            type="number"
                            dataKey="pc1"
                            name="PC1"
                            tick={{ fill: '#7b8497', fontSize: 12 }}
                            axisLine={{ stroke: '#dfe4ec' }}
                            tickLine={false}
                            label={{ value: 'Principal Component 1', position: 'insideBottom', offset: -12, fill: '#667085', fontSize: 12 }}
                          />
                          <YAxis
                            type="number"
                            dataKey="pc2"
                            name="PC2"
                            tick={{ fill: '#7b8497', fontSize: 12 }}
                            axisLine={{ stroke: '#dfe4ec' }}
                            tickLine={false}
                            label={{ value: 'Principal Component 2', angle: -90, position: 'insideLeft', fill: '#667085', fontSize: 12 }}
                          />
                          <Tooltip
                            cursor={{ strokeDasharray: '4 4' }}
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null
                              const point = payload[0].payload
                              return (
                                <div className="pca-tooltip">
                                  <strong>Patient #{point.id}</strong>
                                  <span className={point.diagnosis === 'Benign' ? 'pca-tooltip-benign' : 'pca-tooltip-malignant'}>{point.diagnosis}</span>
                                  <small>PC1: {Number(point.pc1).toFixed(3)}</small>
                                  <small>PC2: {Number(point.pc2).toFixed(3)}</small>
                                </div>
                              )
                            }}
                          />
                          <Legend content={() => null} />
                          <Scatter
                            name="Benign"
                            data={(pcaResult.points || []).filter((point: any) => point.diagnosis === 'Benign')}
                            fill="#159B83"
                            fillOpacity={0.72}
                            shape="circle"
                          />
                          <Scatter
                            name="Malignant"
                            data={(pcaResult.points || []).filter((point: any) => point.diagnosis === 'Malignant')}
                            fill="#E87979"
                            fillOpacity={0.78}
                            shape="circle"
                          />
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="pca-info-panel">
                    <div className="pca-info-icon"><Brain size={20} /></div>
                    <div>
                      <strong>How to read this visualization</strong>
                      <p>PCA compresses the 30 original numerical features into two principal components. Samples that appear closer together have more similar combined feature patterns in this two-dimensional view. This chart is for exploring patterns and does not itself make a diagnosis.</p>
                    </div>
                  </div>
                </>
              )}
            </section>
          ) : activePage === 'Model Comparison' ? (
            <ModelComparison />
          ) : activePage === 'Confusion Matrix' ? (
            <ConfusionMatrix />
          ) : activePage === 'Prediction Demo' ? (
            <PredictionDemo />
          ) : (
            <section className="panel placeholder-panel">
              <div className="placeholder-icon">
                <FileText size={28} />
              </div>
              <h2>{activePage}</h2>
              <p>
                This section is ready for the next development step.
              </p>
              <button
                onClick={() => setActivePage('Dashboard')}
              >
                ← Back to Dashboard
              </button>
            </section>
          )}

          <footer className="page-footer">
            <span>© 2026 CancerCare Analytics</span>
            <span>For educational and research purposes only</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
