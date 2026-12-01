import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Dataset from './pages/Dataset.jsx'
import Notebook from './pages/Notebook.jsx'
import ExcelView from './pages/ExcelView.jsx'
import Insights from './pages/Insights.jsx'

// Add or reorder tabs here; the sidebar and routes both read from this list.
const TABS = [
  { path: '/dashboard', label: 'Dashboard', element: <Dashboard /> },
  { path: '/dataset', label: 'Dataset', element: <Dataset /> },
  { path: '/notebook', label: 'Notebook', element: <Notebook /> },
  { path: '/excel', label: 'Excel workbook', element: <ExcelView /> },
  { path: '/insights', label: 'Insights', element: <Insights /> },
]

export default function App() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <strong>Churn Analysis</strong>
            <small>Telco customers</small>
          </div>
        </div>
        <nav aria-label="Sections">
          {TABS.map((t) => (
            <NavLink key={t.path} to={t.path} className={({ isActive }) => (isActive ? 'tab active' : 'tab')}>
              {t.label}
            </NavLink>
          ))}
        </nav>
        <a className="source" href="https://www.kaggle.com/datasets/blastchar/telco-customer-churn" target="_blank" rel="noreferrer">
          Data: Kaggle Telco Customer Churn
        </a>
      </aside>
      <main className="content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          {TABS.map((t) => (
            <Route key={t.path} path={t.path} element={t.element} />
          ))}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}
