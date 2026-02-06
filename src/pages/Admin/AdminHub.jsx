import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserContext } from '../../App'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  Database,
  CheckCircle2,
  XCircle
} from 'lucide-react'
import './AdminHub.css'

function AdminHub() {
  const navigate = useNavigate()
  const { indicators, setIndicators, userRole } = useContext(UserContext)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showInactive, setShowInactive] = useState(false)

  // Get unique categories
  const categories = [...new Set(indicators.map(i => i.category))]

  // Filter indicators
  const filteredIndicators = indicators.filter(indicator => {
    const matchesSearch = indicator.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         indicator.indicatorId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !categoryFilter || indicator.category === categoryFilter
    const matchesActive = showInactive || indicator.isActive
    return matchesSearch && matchesCategory && matchesActive
  })

  // Group by indicator ID to show versions
  const groupedIndicators = filteredIndicators.reduce((acc, indicator) => {
    if (!acc[indicator.indicatorId]) {
      acc[indicator.indicatorId] = []
    }
    acc[indicator.indicatorId].push(indicator)
    return acc
  }, {})

  const handleToggleActive = (indicatorId) => {
    setIndicators(prev => prev.map(ind => 
      ind.id === indicatorId ? { ...ind, isActive: !ind.isActive } : ind
    ))
  }

  if (userRole !== 'admin') {
    return (
      <div className="access-denied">
        <Database size={48} />
        <h2>Access Denied</h2>
        <p>You need Administrator privileges to access the Key Indicators Hub.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go Back
        </button>
      </div>
    )
  }

  return (
    <div className="admin-hub">
      <div className="page-header">
        <div className="header-left">
          <div className="header-icon">
            <Database size={28} />
          </div>
          <div>
            <h1>Key Indicators Hub</h1>
            <p className="header-subtitle">Manage Key Indicators and their sizing data</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/admin/indicator/new')}
          >
            <Plus size={18} />
            New Indicator
          </button>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input 
            type="text" 
            placeholder="Search indicators..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="toolbar-filters">
          <select 
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <label className="toggle-filter">
            <input 
              type="checkbox" 
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
            />
            <span>Show Inactive</span>
          </label>
        </div>
      </div>

      <div className="indicators-grid">
        {Object.entries(groupedIndicators).map(([indicatorId, versions]) => {
          const activeVersion = versions.find(v => v.isActive) || versions[0]
          const hasInactiveVersions = versions.some(v => !v.isActive)

          return (
            <div 
              key={indicatorId} 
              className={`indicator-card ${!activeVersion.isActive ? 'inactive' : ''}`}
            >
              <div className="card-header">
                <div className="card-title">
                  <h3>{activeVersion.title}</h3>
                  <span className="indicator-id">{indicatorId}</span>
                </div>
                <div className="card-status">
                  {activeVersion.isActive ? (
                    <span className="status-badge active">
                      <CheckCircle2 size={12} />
                      Active
                    </span>
                  ) : (
                    <span className="status-badge inactive">
                      <XCircle size={12} />
                      Inactive
                    </span>
                  )}
                </div>
              </div>

              <div className="card-meta">
                <span className="meta-item">
                  <strong>Product:</strong> {activeVersion.product}
                </span>
                <span className="meta-item">
                  <strong>Category:</strong> {activeVersion.category}
                </span>
                <span className="meta-item">
                  <strong>Version:</strong> {activeVersion.versionNumber}
                </span>
              </div>

              <div className="card-sizing">
                <span className="sizing-label">Sizing:</span>
                <div className="sizing-badges">
                  {activeVersion.sizing.map(size => (
                    <span 
                      key={size.size} 
                      className={`size-badge size-${size.size.toLowerCase()}`}
                    >
                      {size.size}: {size.effortDays} PD
                    </span>
                  ))}
                </div>
              </div>

              <div className="card-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => navigate(`/admin/indicator/${activeVersion.id}`)}
                >
                  <Edit2 size={14} />
                  Edit
                </button>
                <button 
                  className={`btn ${activeVersion.isActive ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => handleToggleActive(activeVersion.id)}
                >
                  {activeVersion.isActive ? (
                    <>
                      <ToggleRight size={14} />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <ToggleLeft size={14} />
                      Activate
                    </>
                  )}
                </button>
              </div>

              {hasInactiveVersions && (
                <div className="version-note">
                  {versions.length} versions available
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="admin-footer">
        <span className="indicator-count">
          {Object.keys(groupedIndicators).length} indicators • 
          {filteredIndicators.filter(i => i.isActive).length} active
        </span>
      </div>
    </div>
  )
}

export default AdminHub
