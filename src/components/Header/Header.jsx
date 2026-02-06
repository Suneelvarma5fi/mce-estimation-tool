import { useContext } from 'react'
import { UserContext } from '../../App'
import { Search, Settings, Bell, HelpCircle, User, ChevronDown } from 'lucide-react'
import './Header.css'

function Header() {
  const { userRole, setUserRole } = useContext(UserContext)

  const roleLabels = {
    reader: 'Reader',
    estimator: 'Estimator',
    admin: 'Administrator'
  }

  return (
    <header className="header">
      <div className="header-left">
        <div className="header-logo">
          {/* Bosch-inspired logo */}
          <div className="bosch-logo">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="13" stroke="white" strokeWidth="2"/>
              <path d="M8 14h12M14 8v12" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="header-title">MCE Estimation Tool</span>
        </div>
        
        <div className="header-divider" />
        
        <div className="header-project">
          <span className="project-label">M&A Complexity Estimator</span>
        </div>
      </div>

      <div className="header-center">
        <div className="header-search">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search indicators, leads..." 
            className="search-input"
          />
        </div>
      </div>

      <div className="header-right">
        {/* Role Switcher for Demo */}
        <div className="role-switcher">
          <label className="role-label">View as:</label>
          <select 
            value={userRole} 
            onChange={(e) => setUserRole(e.target.value)}
            className="role-select"
          >
            <option value="reader">Reader</option>
            <option value="estimator">Estimator</option>
            <option value="admin">Administrator</option>
          </select>
        </div>

        <div className="header-divider" />

        <button className="header-icon-btn" title="Help">
          <HelpCircle size={18} />
        </button>
        <button className="header-icon-btn" title="Settings">
          <Settings size={18} />
        </button>
        <button className="header-icon-btn notification-btn" title="Notifications">
          <Bell size={18} />
          <span className="notification-badge">2</span>
        </button>
        
        <div className="header-user">
          <div className="user-avatar">MB</div>
          <div className="user-info">
            <span className="user-name">Matthias B.</span>
            <span className="user-role">{roleLabels[userRole]}</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
