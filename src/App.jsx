import { HashRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, createContext } from 'react'
import Layout from './components/Layout/Layout'
import EstimatorWelcome from './pages/Estimator/EstimatorWelcome'
import EstimatorWorkspace from './pages/Estimator/EstimatorWorkspace'
import AdminHub from './pages/Admin/AdminHub'
import AdminEditIndicator from './pages/Admin/AdminEditIndicator'
import ReaderReference from './pages/Reader/ReaderReference'
import LeadsList from './pages/Estimator/LeadsList'
import ConnectionTest from './components/ConnectionTest/ConnectionTest'
import './App.css'

// Create context for user role
export const UserContext = createContext()

// Sample Key Indicators Data
export const sampleKeyIndicators = [
  {
    id: 1,
    indicatorId: 'EXCH-001',
    title: 'User Mailbox Migration',
    category: 'Collaboration',
    product: 'Exchange Online',
    activityType: 'Both',
    versionNumber: 3,
    isActive: true,
    assessmentQuestions: '1. How many mailboxes do you have?\n2. How complex is the application infrastructure?\n3. Are there shared mailboxes or distribution lists?',
    sizing: [
      { size: 'S', criteria: 'Less than 300 users, simple infrastructure', effortDays: 5, durationWeeks: 2, costEUR: 4000 },
      { size: 'M', criteria: '300-2000 users, moderate complexity', effortDays: 15, durationWeeks: 4, costEUR: 12000 },
      { size: 'L', criteria: 'More than 2000 users, complex infrastructure', effortDays: 40, durationWeeks: 8, costEUR: 30000 },
    ]
  },
  {
    id: 2,
    indicatorId: 'SPO-001',
    title: 'SharePoint Site Setup',
    category: 'Collaboration',
    product: 'SharePoint Online',
    activityType: 'Both',
    versionNumber: 1,
    isActive: true,
    assessmentQuestions: '1. How many SharePoint sites need to be migrated?\n2. Is there custom development involved?\n3. Are there external connections or nested sites?',
    sizing: [
      { size: 'S', criteria: 'Pure SPO, no custom development', effortDays: 3, durationWeeks: 1, costEUR: 2400 },
      { size: 'M', criteria: 'Low amount of connections, some customization', effortDays: 10, durationWeeks: 3, costEUR: 8000 },
      { size: 'L', criteria: 'Nested sites, custom development required', effortDays: 25, durationWeeks: 6, costEUR: 20000 },
    ]
  },
  {
    id: 3,
    indicatorId: 'AD-001',
    title: 'AD Domain Migration',
    category: 'Identity',
    product: 'Active Directory',
    activityType: 'Both',
    versionNumber: 5,
    isActive: true,
    assessmentQuestions: '1. How many users and groups need to be migrated?\n2. How many applications are AD-integrated?\n3. Is there a trust relationship to maintain?',
    sizing: [
      { size: 'S', criteria: 'Less than 5000 Users/Groups', effortDays: 8, durationWeeks: 3, costEUR: 6400 },
      { size: 'M', criteria: 'Less than 5000 users and less than 20 Apps', effortDays: 20, durationWeeks: 5, costEUR: 16000 },
      { size: 'L', criteria: 'Less than 10000 users and less than 50 Apps', effortDays: 45, durationWeeks: 10, costEUR: 36000 },
    ]
  },
  {
    id: 4,
    indicatorId: 'AAD-001',
    title: 'Azure AD Configuration',
    category: 'Identity',
    product: 'Azure Active Directory',
    activityType: 'Integration',
    versionNumber: 2,
    isActive: true,
    assessmentQuestions: '1. What conditional access policies are required?\n2. Is MFA already in place?\n3. Are there B2B/B2C requirements?',
    sizing: [
      { size: 'S', criteria: 'Basic SSO setup, standard MFA', effortDays: 4, durationWeeks: 1, costEUR: 3200 },
      { size: 'M', criteria: 'Custom conditional access, some B2B', effortDays: 12, durationWeeks: 3, costEUR: 9600 },
      { size: 'L', criteria: 'Complex policies, B2B/B2C integration', effortDays: 30, durationWeeks: 6, costEUR: 24000 },
    ]
  },
  {
    id: 5,
    indicatorId: 'WIN-001',
    title: 'Windows Client Migration',
    category: 'Clients',
    product: 'Windows 11',
    activityType: 'Both',
    versionNumber: 1,
    isActive: true,
    assessmentQuestions: '1. How many client devices need migration?\n2. What is the current OS version mix?\n3. Are there specialized applications?',
    sizing: [
      { size: 'S', criteria: 'Less than 500 devices, standard apps', effortDays: 10, durationWeeks: 4, costEUR: 8000 },
      { size: 'M', criteria: '500-2000 devices, some specialized apps', effortDays: 25, durationWeeks: 8, costEUR: 20000 },
      { size: 'L', criteria: 'More than 2000 devices, complex app landscape', effortDays: 60, durationWeeks: 16, costEUR: 48000 },
    ]
  },
  {
    id: 6,
    indicatorId: 'INTUNE-001',
    title: 'Intune Device Management',
    category: 'Clients',
    product: 'Microsoft Intune',
    activityType: 'Integration',
    versionNumber: 2,
    isActive: true,
    assessmentQuestions: '1. How many devices will be managed?\n2. What platforms need support (Windows, iOS, Android)?\n3. Are there compliance requirements?',
    sizing: [
      { size: 'S', criteria: 'Single platform, basic policies', effortDays: 5, durationWeeks: 2, costEUR: 4000 },
      { size: 'M', criteria: 'Multi-platform, compliance policies', effortDays: 15, durationWeeks: 4, costEUR: 12000 },
      { size: 'L', criteria: 'Full MDM/MAM, complex compliance', effortDays: 35, durationWeeks: 8, costEUR: 28000 },
    ]
  },
  {
    id: 7,
    indicatorId: 'TEAMS-001',
    title: 'Teams Deployment',
    category: 'Collaboration',
    product: 'Microsoft Teams',
    activityType: 'Both',
    versionNumber: 1,
    isActive: true,
    assessmentQuestions: '1. Is Teams already in use?\n2. Are there telephony requirements?\n3. How many external guests need access?',
    sizing: [
      { size: 'S', criteria: 'Basic Teams rollout, no telephony', effortDays: 4, durationWeeks: 2, costEUR: 3200 },
      { size: 'M', criteria: 'Teams with basic telephony', effortDays: 12, durationWeeks: 4, costEUR: 9600 },
      { size: 'L', criteria: 'Full Teams Phone System, contact center', effortDays: 30, durationWeeks: 8, costEUR: 24000 },
    ]
  },
  {
    id: 8,
    indicatorId: 'NET-001',
    title: 'Network Integration',
    category: 'General',
    product: 'Network Infrastructure',
    activityType: 'Both',
    versionNumber: 1,
    isActive: true,
    assessmentQuestions: '1. How many sites/locations are involved?\n2. Is VPN required?\n3. What are the bandwidth requirements?',
    sizing: [
      { size: 'S', criteria: 'Single site, basic VPN', effortDays: 5, durationWeeks: 2, costEUR: 4000 },
      { size: 'M', criteria: '2-5 sites, site-to-site VPN', effortDays: 15, durationWeeks: 4, costEUR: 12000 },
      { size: 'L', criteria: 'Multi-site, complex network topology', effortDays: 40, durationWeeks: 10, costEUR: 32000 },
    ]
  },
]

// Sample Leads Data
export const sampleLeads = [
  {
    id: 1,
    projectName: 'BSH Carve-Out',
    customer: 'BSH Hausgeräte',
    jiraTicket: 'MCE-124',
    activityType: 'CarveOut',
    status: 'In Progress',
    createdDate: '2025-11-15',
    estimatedEffort: 85,
    estimatedDuration: 12,
    estimatedCost: 68000,
  },
  {
    id: 2,
    projectName: 'Siemens Energy Integration',
    customer: 'Siemens Energy',
    jiraTicket: 'MCE-121',
    activityType: 'Integration',
    status: 'Completed',
    createdDate: '2025-10-20',
    estimatedEffort: 120,
    estimatedDuration: 16,
    estimatedCost: 96000,
  },
  {
    id: 3,
    projectName: 'New Acquisition Assessment',
    customer: 'TBD',
    jiraTicket: null,
    activityType: 'Integration',
    status: 'Draft',
    createdDate: '2025-11-18',
    estimatedEffort: 0,
    estimatedDuration: 0,
    estimatedCost: 0,
  },
]

function App() {
  const [userRole, setUserRole] = useState('estimator') // 'reader', 'estimator', 'admin'
  const [indicators, setIndicators] = useState(sampleKeyIndicators)
  const [leads, setLeads] = useState(sampleLeads)

  return (
    <UserContext.Provider value={{ userRole, setUserRole, indicators, setIndicators, leads, setLeads }}>
      <Router>
        <Layout>
          <Routes>
            {/* Estimator Routes */}
            <Route path="/" element={<EstimatorWelcome />} />
            <Route path="/estimate/:mode" element={<EstimatorWorkspace />} />
            <Route path="/leads" element={<LeadsList />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminHub />} />
            <Route path="/admin/indicator/:id" element={<AdminEditIndicator />} />
            <Route path="/admin/indicator/new" element={<AdminEditIndicator />} />
            
            {/* Reader Routes */}
            <Route path="/reference" element={<ReaderReference />} />
            
            {/* Dev/Admin Routes */}
            <Route path="/connection-test" element={<ConnectionTest />} />
          </Routes>
        </Layout>
      </Router>
    </UserContext.Provider>
  )
}

export default App
