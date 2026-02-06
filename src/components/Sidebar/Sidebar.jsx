import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { UserContext } from '../../App'
import { 
  Calculator, 
  FileText, 
  Database, 
  BookOpen,
  Settings,
  Star,
  Clock,
  ChevronDown
} from 'lucide-react'
import './Sidebar.css'

function Sidebar() {
  const { userRole } = useContext(UserContext)

  const estimatorNav = [
    { path: '/', icon: Calculator, label: 'New Estimation' },
    { path: '/leads', icon: FileText, label: 'My Leads' },
  ]

  const adminNav = [
    { path: '/admin', icon: Database, label: 'Key Indicators Hub' },
  ]

  const readerNav = [
    { path: '/reference', icon: BookOpen, label: 'Reference Page' },
  ]

  // Determine which nav items to show based on role
  let navItems = []
  if (userRole === 'admin') {
    navItems = [...estimatorNav, ...adminNav, ...readerNav]
  } else if (userRole === 'estimator') {
    navItems = [...estimatorNav, ...readerNav]
  } else {
    navItems = [...readerNav]
  }

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            end={item.path === '/'}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {(userRole === 'estimator' || userRole === 'admin') && (
        <div className="sidebar-section">
          <button className="sidebar-section-header">
            <Star size={14} />
            <span>Recent Leads</span>
            <ChevronDown size={14} className="chevron" />
          </button>
          <div className="sidebar-section-content">
            <a href="#" className="sidebar-item">
              <Clock size={14} />
              <span>BSH Carve-Out</span>
            </a>
            <a href="#" className="sidebar-item">
              <Clock size={14} />
              <span>Siemens Energy</span>
            </a>
          </div>
        </div>
      )}

      <div className="sidebar-footer">
        <div className="sidebar-version">
          <span>Version 1.0.0</span>
        </div>
        <button className="sidebar-settings">
          <Settings size={16} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
