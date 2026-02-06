import { useState, useContext, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { UserContext } from '../../App'
import { 
  ChevronLeft, 
  Save, 
  Plus, 
  Trash2, 
  AlertTriangle,
  Info
} from 'lucide-react'
import './AdminEditIndicator.css'

function AdminEditIndicator() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { indicators, setIndicators } = useContext(UserContext)
  
  const isNew = id === 'new' || !id
  const existingIndicator = !isNew ? indicators.find(i => i.id === parseInt(id)) : null

  const [formData, setFormData] = useState({
    indicatorId: '',
    title: '',
    category: 'Collaboration',
    product: '',
    activityType: 'Both',
    assessmentQuestions: '',
    sizing: [
      { size: 'S', criteria: '', effortDays: 0, durationWeeks: 0, costEUR: 0 },
      { size: 'M', criteria: '', effortDays: 0, durationWeeks: 0, costEUR: 0 },
      { size: 'L', criteria: '', effortDays: 0, durationWeeks: 0, costEUR: 0 },
    ]
  })

  const [showVersionWarning, setShowVersionWarning] = useState(false)

  useEffect(() => {
    if (existingIndicator) {
      setFormData({
        indicatorId: existingIndicator.indicatorId,
        title: existingIndicator.title,
        category: existingIndicator.category,
        product: existingIndicator.product,
        activityType: existingIndicator.activityType,
        assessmentQuestions: existingIndicator.assessmentQuestions,
        sizing: [...existingIndicator.sizing]
      })
    }
  }, [existingIndicator])

  const categories = ['Collaboration', 'Identity', 'Clients', 'General']
  const activityTypes = ['Integration', 'CarveOut', 'Both']

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSizingChange = (index, field, value) => {
    setFormData(prev => {
      const newSizing = [...prev.sizing]
      newSizing[index] = { 
        ...newSizing[index], 
        [field]: field.includes('Days') || field.includes('Weeks') || field.includes('EUR') 
          ? parseFloat(value) || 0 
          : value 
      }
      return { ...prev, sizing: newSizing }
    })
  }

  const handleAddSize = () => {
    const sizes = ['S', 'M', 'L', 'XL', 'XXL']
    const existingSizes = formData.sizing.map(s => s.size)
    const nextSize = sizes.find(s => !existingSizes.includes(s)) || 'New'
    
    setFormData(prev => ({
      ...prev,
      sizing: [...prev.sizing, { size: nextSize, criteria: '', effortDays: 0, durationWeeks: 0, costEUR: 0 }]
    }))
  }

  const handleRemoveSize = (index) => {
    setFormData(prev => ({
      ...prev,
      sizing: prev.sizing.filter((_, i) => i !== index)
    }))
  }

  const handleSave = () => {
    if (!isNew) {
      setShowVersionWarning(true)
    } else {
      saveIndicator(false)
    }
  }

  const saveIndicator = (createNewVersion) => {
    const newId = Math.max(...indicators.map(i => i.id)) + 1
    
    if (createNewVersion && existingIndicator) {
      // Deactivate old version
      setIndicators(prev => prev.map(ind => 
        ind.id === existingIndicator.id ? { ...ind, isActive: false } : ind
      ))
      
      // Create new version
      const newIndicator = {
        id: newId,
        ...formData,
        versionNumber: existingIndicator.versionNumber + 1,
        isActive: true
      }
      
      setIndicators(prev => [...prev, newIndicator])
    } else if (isNew) {
      // Create brand new indicator
      const newIndicator = {
        id: newId,
        ...formData,
        versionNumber: 1,
        isActive: true
      }
      
      setIndicators(prev => [...prev, newIndicator])
    }

    setShowVersionWarning(false)
    navigate('/admin')
  }

  return (
    <div className="admin-edit">
      <div className="edit-header">
        <button className="back-btn" onClick={() => navigate('/admin')}>
          <ChevronLeft size={20} />
          Back
        </button>
        <h1>{isNew ? 'New Key Indicator' : `Editing: ${formData.title}`}</h1>
      </div>

      <div className="edit-form">
        <div className="form-section">
          <h2>Basic Information</h2>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text"
                className="form-input"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="e.g., User Mailbox Migration"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Indicator ID *</label>
              <input
                type="text"
                className="form-input"
                value={formData.indicatorId}
                onChange={(e) => handleInputChange('indicatorId', e.target.value)}
                placeholder="e.g., EXCH-001"
                disabled={!isNew}
              />
              {!isNew && (
                <span className="form-hint">ID cannot be changed for existing indicators</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Product *</label>
              <input
                type="text"
                className="form-input"
                value={formData.product}
                onChange={(e) => handleInputChange('product', e.target.value)}
                placeholder="e.g., Exchange Online"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Activity Type *</label>
              <select
                className="form-select"
                value={formData.activityType}
                onChange={(e) => handleInputChange('activityType', e.target.value)}
              >
                {activityTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Assessment Questions</label>
            <textarea
              className="form-textarea"
              value={formData.assessmentQuestions}
              onChange={(e) => handleInputChange('assessmentQuestions', e.target.value)}
              placeholder="Enter guiding questions for estimators (one per line)..."
              rows={4}
            />
            <span className="form-hint">
              <Info size={12} /> These questions help estimators determine the appropriate sizing.
            </span>
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <h2>Sizing Details {!isNew && `(Version ${existingIndicator?.versionNumber})`}</h2>
            <button className="btn btn-secondary" onClick={handleAddSize}>
              <Plus size={14} />
              Add Size (e.g., XL)
            </button>
          </div>

          <div className="sizing-table">
            <div className="sizing-header">
              <span>Size</span>
              <span>Guiding Criteria</span>
              <span>Effort (Days)</span>
              <span>Duration (Weeks)</span>
              <span>Cost (EUR)</span>
              <span></span>
            </div>
            {formData.sizing.map((size, index) => (
              <div key={index} className="sizing-row">
                <div className="size-input">
                  <input
                    type="text"
                    className="form-input size-code"
                    value={size.size}
                    onChange={(e) => handleSizingChange(index, 'size', e.target.value)}
                    maxLength={3}
                  />
                </div>
                <div className="criteria-input">
                  <textarea
                    className="form-textarea"
                    value={size.criteria}
                    onChange={(e) => handleSizingChange(index, 'criteria', e.target.value)}
                    placeholder="Describe criteria for this size..."
                    rows={2}
                  />
                </div>
                <div className="number-input">
                  <input
                    type="number"
                    className="form-input"
                    value={size.effortDays}
                    onChange={(e) => handleSizingChange(index, 'effortDays', e.target.value)}
                    min={0}
                  />
                </div>
                <div className="number-input">
                  <input
                    type="number"
                    className="form-input"
                    value={size.durationWeeks}
                    onChange={(e) => handleSizingChange(index, 'durationWeeks', e.target.value)}
                    min={0}
                  />
                </div>
                <div className="number-input">
                  <input
                    type="number"
                    className="form-input"
                    value={size.costEUR}
                    onChange={(e) => handleSizingChange(index, 'costEUR', e.target.value)}
                    min={0}
                  />
                </div>
                <div className="action-input">
                  {formData.sizing.length > 1 && (
                    <button 
                      className="remove-btn"
                      onClick={() => handleRemoveSize(index)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/admin')}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} />
            {isNew ? 'Create Indicator' : 'Save as New Version'}
          </button>
        </div>
      </div>

      {/* Version Warning Modal */}
      {showVersionWarning && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <AlertTriangle size={24} className="warning-icon" />
              <h3>Create New Version?</h3>
            </div>
            <div className="modal-body">
              <p>
                Saving changes will create a <strong>new version</strong> of this indicator.
                The previous version will be marked as inactive but preserved for historical records.
              </p>
              <p>
                Current version: <strong>v{existingIndicator?.versionNumber}</strong><br />
                New version: <strong>v{(existingIndicator?.versionNumber || 0) + 1}</strong>
              </p>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowVersionWarning(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={() => saveIndicator(true)}>
                Create New Version
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminEditIndicator
