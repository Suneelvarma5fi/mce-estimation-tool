import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserContext } from '../../App'
import { 
  PlayCircle, 
  PlusCircle, 
  Link2, 
  FileText,
  ArrowRight,
  Calculator,
  Clock,
  CheckCircle2
} from 'lucide-react'
import './EstimatorWelcome.css'

function EstimatorWelcome() {
  const navigate = useNavigate()
  const { userRole, leads } = useContext(UserContext)

  const stats = {
    totalLeads: leads.length,
    completed: leads.filter(l => l.status === 'Completed').length,
    inProgress: leads.filter(l => l.status === 'In Progress').length,
  }

  if (userRole === 'reader') {
    navigate('/reference')
    return null
  }

  return (
    <div className="estimator-welcome">
      <div className="welcome-header">
        <div className="welcome-logo">
          <Calculator size={48} strokeWidth={1.5} />
        </div>
        <h1>M&A Complexity Estimator</h1>
        <p className="welcome-subtitle">
          Create accurate project estimates for integration and carve-out projects 
          with our guided assessment tool.
        </p>
      </div>

      <div className="welcome-actions">
        <h2>What would you like to do?</h2>
        
        <div className="action-cards">
          <button 
            className="action-card simulation"
            onClick={() => navigate('/estimate/simulation')}
          >
            <div className="action-icon">
              <PlayCircle size={32} />
            </div>
            <div className="action-content">
              <h3>Run a Quick Simulation</h3>
              <p>Explore scenarios without creating permanent records. Perfect for demos and what-if analysis.</p>
            </div>
            <ArrowRight size={20} className="action-arrow" />
          </button>

          <button 
            className="action-card new-lead"
            onClick={() => navigate('/estimate/new')}
          >
            <div className="action-icon">
              <PlusCircle size={32} />
            </div>
            <div className="action-content">
              <h3>Create New Lead & Jira Ticket</h3>
              <p>Start a new estimation and automatically create a linked Jira/ADO ticket for tracking.</p>
            </div>
            <ArrowRight size={20} className="action-arrow" />
          </button>
        </div>

        <div className="link-existing">
          <span className="divider-text">OR</span>
          <div className="link-input-group">
            <Link2 size={18} />
            <input 
              type="text" 
              placeholder="Link to an existing Jira/ADO Ticket (e.g., MCE-123)"
              className="link-input"
            />
            <button className="btn btn-secondary">Link</button>
          </div>
        </div>
      </div>

      <div className="welcome-stats">
        <div className="stat-card">
          <div className="stat-icon total">
            <FileText size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalLeads}</span>
            <span className="stat-label">Total Leads</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon progress">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.inProgress}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon completed">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      <div className="recent-leads">
        <div className="section-header">
          <h3>Recent Leads</h3>
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/leads')}
          >
            View All Leads
          </button>
        </div>
        <div className="leads-table">
          <table>
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Status</th>
                <th>Estimated Effort</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.slice(0, 3).map((lead) => (
                <tr key={lead.id}>
                  <td className="lead-name">
                    <span>{lead.projectName}</span>
                    {lead.jiraTicket && (
                      <span className="jira-badge">{lead.jiraTicket}</span>
                    )}
                  </td>
                  <td>{lead.customer}</td>
                  <td>
                    <span className={`type-badge ${lead.activityType.toLowerCase()}`}>
                      {lead.activityType}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${lead.status.toLowerCase().replace(' ', '-')}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td>
                    {lead.estimatedEffort > 0 ? (
                      <span>{lead.estimatedEffort} PD / €{lead.estimatedCost.toLocaleString()}</span>
                    ) : (
                      <span className="no-estimate">Not estimated</span>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm">Open</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default EstimatorWelcome
