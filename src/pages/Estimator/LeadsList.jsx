import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserContext } from '../../App'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  FileText,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import './LeadsList.css'

function LeadsList() {
  const navigate = useNavigate()
  const { leads } = useContext(UserContext)

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle2 size={16} className="status-icon completed" />
      case 'In Progress':
        return <Clock size={16} className="status-icon in-progress" />
      default:
        return <AlertCircle size={16} className="status-icon draft" />
    }
  }

  return (
    <div className="leads-list-page">
      <div className="page-header">
        <div className="header-left">
          <h1>My Leads</h1>
          <p className="header-subtitle">Manage and track all your M&A estimation leads</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => navigate('/estimate/new')}>
            <Plus size={18} />
            New Lead
          </button>
        </div>
      </div>

      <div className="leads-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input type="text" placeholder="Search leads..." />
        </div>
        <div className="toolbar-filters">
          <select className="filter-select">
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select className="filter-select">
            <option value="">All Types</option>
            <option value="integration">Integration</option>
            <option value="carveout">Carve-Out</option>
          </select>
          <button className="btn btn-secondary">
            <Filter size={16} />
            More Filters
          </button>
        </div>
      </div>

      <div className="leads-table-container">
        <table className="leads-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Project Name</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Jira/ADO</th>
              <th>Created</th>
              <th>Effort (PD)</th>
              <th>Duration</th>
              <th>Cost (€)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>
                  <div className="status-cell">
                    {getStatusIcon(lead.status)}
                    <span className={`status-text ${lead.status.toLowerCase().replace(' ', '-')}`}>
                      {lead.status}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="project-cell">
                    <FileText size={16} className="project-icon" />
                    <span className="project-name">{lead.projectName}</span>
                  </div>
                </td>
                <td>{lead.customer || '—'}</td>
                <td>
                  <span className={`type-badge ${lead.activityType.toLowerCase()}`}>
                    {lead.activityType}
                  </span>
                </td>
                <td>
                  {lead.jiraTicket ? (
                    <a href="#" className="jira-link">
                      {lead.jiraTicket}
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="no-link">—</span>
                  )}
                </td>
                <td className="date-cell">{lead.createdDate}</td>
                <td className="number-cell">
                  {lead.estimatedEffort > 0 ? lead.estimatedEffort : '—'}
                </td>
                <td className="number-cell">
                  {lead.estimatedDuration > 0 ? `${lead.estimatedDuration} wks` : '—'}
                </td>
                <td className="number-cell cost-cell">
                  {lead.estimatedCost > 0 ? `€${lead.estimatedCost.toLocaleString()}` : '—'}
                </td>
                <td>
                  <button className="row-action-btn">
                    <MoreHorizontal size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="leads-footer">
        <span className="leads-count">{leads.length} leads total</span>
        <div className="pagination">
          <button className="btn btn-secondary" disabled>Previous</button>
          <span className="page-info">Page 1 of 1</span>
          <button className="btn btn-secondary" disabled>Next</button>
        </div>
      </div>
    </div>
  )
}

export default LeadsList
