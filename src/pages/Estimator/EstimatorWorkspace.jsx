import { useState, useContext, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { UserContext } from '../../App'
import { 
  ChevronLeft, 
  ChevronRight, 
  FileDown, 
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2
} from 'lucide-react'
import { generateProposal } from '../../utils/generateProposal'
import './EstimatorWorkspace.css'

function EstimatorWorkspace() {
  const { mode } = useParams()
  const navigate = useNavigate()
  const { indicators } = useContext(UserContext)
  
  const isSimulation = mode === 'simulation'
  
  // Group indicators by category
  const categories = useMemo(() => {
    const cats = {}
    indicators.filter(i => i.isActive).forEach(indicator => {
      if (!cats[indicator.category]) {
        cats[indicator.category] = []
      }
      cats[indicator.category].push(indicator)
    })
    return cats
  }, [indicators])

  const categoryList = Object.keys(categories)
  
  // State
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0)
  const [selections, setSelections] = useState({})
  const [comments, setComments] = useState({})
  const [projectInfo, setProjectInfo] = useState({
    projectName: isSimulation ? 'Simulation Session' : '',
    customer: '',
    activityType: 'Integration',
    jiraTicket: isSimulation ? null : 'MCE-' + Math.floor(Math.random() * 900 + 100),
  })
  const [showCommentFor, setShowCommentFor] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const currentCategory = categoryList[currentCategoryIndex]
  const currentIndicators = categories[currentCategory] || []

  // Calculate totals
  const totals = useMemo(() => {
    let effort = 0
    let duration = 0
    let cost = 0
    let selectedCount = 0

    Object.entries(selections).forEach(([indicatorId, size]) => {
      if (size && size !== 'NA') {
        const indicator = indicators.find(i => i.id === parseInt(indicatorId))
        if (indicator) {
          const sizing = indicator.sizing.find(s => s.size === size)
          if (sizing) {
            effort += sizing.effortDays
            duration = Math.max(duration, sizing.durationWeeks)
            cost += sizing.costEUR
            selectedCount++
          }
        }
      }
    })

    return { effort, duration, cost, selectedCount }
  }, [selections, indicators])

  // Progress calculation
  const totalIndicators = indicators.filter(i => i.isActive).length
  const progress = (Object.keys(selections).length / totalIndicators) * 100

  const handleSizeSelect = (indicatorId, size) => {
    setSelections(prev => ({
      ...prev,
      [indicatorId]: size
    }))
  }

  const handleCommentChange = (indicatorId, comment) => {
    setComments(prev => ({
      ...prev,
      [indicatorId]: comment
    }))
  }

  const handleNext = () => {
    if (currentCategoryIndex < categoryList.length - 1) {
      setCurrentCategoryIndex(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentCategoryIndex > 0) {
      setCurrentCategoryIndex(prev => prev - 1)
    }
  }

  const handleGenerateProposal = async () => {
    setIsGenerating(true)
    try {
      const filename = await generateProposal({
        projectInfo,
        selections,
        comments,
        indicators,
        totals
      })
      // Show success feedback
      alert(`Proposal generated successfully!\n\nFile: ${filename}`)
    } catch (error) {
      console.error('Error generating proposal:', error)
      alert('Error generating proposal. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="estimator-workspace">
      {/* Project Header */}
      <div className="workspace-header">
        <div className="project-info">
          <button className="back-btn" onClick={() => navigate('/')}>
            <ChevronLeft size={20} />
            Back
          </button>
          <div className="project-details">
            <h1>{projectInfo.projectName || 'New Estimation'}</h1>
            <div className="project-meta">
              {projectInfo.customer && <span>Customer: {projectInfo.customer}</span>}
              <span className={`activity-badge ${projectInfo.activityType.toLowerCase()}`}>
                {projectInfo.activityType}
              </span>
              {projectInfo.jiraTicket && (
                <span className="jira-link">Jira: {projectInfo.jiraTicket}</span>
              )}
              {isSimulation && (
                <span className="simulation-badge">
                  <AlertCircle size={14} />
                  Simulation Mode
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-section">
        <div className="progress-label">
          <span>Progress: {Math.round(progress)}% complete</span>
          <span>{totals.selectedCount} of {totalIndicators} indicators assessed</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {categoryList.map((cat, index) => {
          const catIndicators = categories[cat]
          const catSelections = catIndicators.filter(i => selections[i.id]).length
          const isComplete = catSelections === catIndicators.length

          return (
            <button
              key={cat}
              className={`category-tab ${index === currentCategoryIndex ? 'active' : ''} ${isComplete ? 'complete' : ''}`}
              onClick={() => setCurrentCategoryIndex(index)}
            >
              {isComplete && <CheckCircle2 size={14} />}
              <span>{cat}</span>
              <span className="tab-count">{catSelections}/{catIndicators.length}</span>
            </button>
          )
        })}
        <button 
          className="category-tab na-tab"
          onClick={() => {}}
        >
          Not Applicable
        </button>
      </div>

      {/* Main Content Area */}
      <div className="workspace-content">
        <div className="indicators-panel">
          <h2 className="category-title">{currentCategory}</h2>
          
          <div className="indicators-list">
            {currentIndicators.map(indicator => (
              <div key={indicator.id} className="indicator-card">
                <div className="indicator-header">
                  <div className="indicator-title-row">
                    <h3>{indicator.title}</h3>
                    <span className="product-badge">{indicator.product}</span>
                  </div>
                  <p className="indicator-id">ID: {indicator.indicatorId} (v{indicator.versionNumber})</p>
                </div>

                <div className="assessment-questions">
                  <button className="questions-toggle">
                    <Info size={14} />
                    <span>Assessment Criteria</span>
                  </button>
                  <div className="questions-content">
                    {indicator.assessmentQuestions.split('\n').map((q, i) => (
                      <p key={i}>{q}</p>
                    ))}
                  </div>
                </div>

                <div className="sizing-options">
                  {indicator.sizing.map(size => (
                    <button
                      key={size.size}
                      className={`size-option ${selections[indicator.id] === size.size ? 'selected' : ''}`}
                      onClick={() => handleSizeSelect(indicator.id, size.size)}
                    >
                      <div className="size-header">
                        <span className={`size-label size-${size.size.toLowerCase()}`}>
                          {size.size}
                        </span>
                        <span className="size-effort">{size.effortDays} PD</span>
                      </div>
                      <p className="size-criteria">{size.criteria}</p>
                      <div className="size-details">
                        <span>{size.durationWeeks} weeks</span>
                        <span>€{size.costEUR.toLocaleString()}</span>
                      </div>
                    </button>
                  ))}
                  <button
                    className={`size-option na-option ${selections[indicator.id] === 'NA' ? 'selected' : ''}`}
                    onClick={() => handleSizeSelect(indicator.id, 'NA')}
                  >
                    <span className="size-label">N/A</span>
                    <p className="size-criteria">Not Applicable</p>
                  </button>
                </div>

                <div className="indicator-actions">
                  <button 
                    className="comment-btn"
                    onClick={() => setShowCommentFor(showCommentFor === indicator.id ? null : indicator.id)}
                  >
                    <MessageSquare size={14} />
                    {comments[indicator.id] ? 'Edit Comment' : 'Add Comment'}
                  </button>
                </div>

                {showCommentFor === indicator.id && (
                  <div className="comment-section">
                    <textarea
                      placeholder="Add notes or justification for your selection..."
                      value={comments[indicator.id] || ''}
                      onChange={(e) => handleCommentChange(indicator.id, e.target.value)}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Summary Panel */}
        <div className="summary-panel">
          <div className="summary-card">
            <h3>Estimate Summary</h3>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="summary-label">Total Effort</span>
                <span className="summary-value">{totals.effort} <small>PD</small></span>
              </div>
              <div className="summary-stat">
                <span className="summary-label">Duration</span>
                <span className="summary-value">~{totals.duration} <small>Weeks</small></span>
              </div>
              <div className="summary-stat highlight">
                <span className="summary-label">Total Cost</span>
                <span className="summary-value">€{totals.cost.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="summary-breakdown">
            <h4>Selection Breakdown</h4>
            {Object.entries(selections).map(([indicatorId, size]) => {
              const indicator = indicators.find(i => i.id === parseInt(indicatorId))
              if (!indicator || size === 'NA') return null
              const sizing = indicator.sizing.find(s => s.size === size)
              return (
                <div key={indicatorId} className="breakdown-item">
                  <span className="breakdown-name">{indicator.title}</span>
                  <span className={`breakdown-size size-${size.toLowerCase()}`}>{size}</span>
                  <span className="breakdown-cost">{sizing?.effortDays} PD</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="workspace-footer">
        <button 
          className="btn btn-secondary"
          onClick={handlePrevious}
          disabled={currentCategoryIndex === 0}
        >
          <ChevronLeft size={18} />
          Previous
        </button>

        <div className="footer-center">
          <span className="category-indicator">
            {currentCategoryIndex + 1} of {categoryList.length}
          </span>
        </div>

        <div className="footer-right">
          {currentCategoryIndex === categoryList.length - 1 ? (
            <button 
              className="btn btn-primary"
              onClick={handleGenerateProposal}
              disabled={isGenerating || totals.selectedCount === 0}
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileDown size={18} />
                  Generate Proposal
                </>
              )}
            </button>
          ) : (
            <button 
              className="btn btn-primary"
              onClick={handleNext}
            >
              Next
              <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default EstimatorWorkspace
