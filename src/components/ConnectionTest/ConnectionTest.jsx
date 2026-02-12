import { useState } from 'react'
import { CheckCircle2, XCircle, Loader2, Database, RefreshCw } from 'lucide-react'
import './ConnectionTest.css'

function ConnectionTest() {
  const [testResult, setTestResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [leads, setLeads] = useState([])
  const [showLeads, setShowLeads] = useState(false)

  const runConnectionTest = async () => {
    setIsLoading(true)
    setTestResult(null)
    
    try {
      // Dynamic import of the Graph service
      const { GraphSharePointService } = await import('../../services/GraphSharePointService')
      const result = await GraphSharePointService.testConnection()
      setTestResult(result)
    } catch (error) {
      setTestResult({
        success: false,
        message: `Test failed: ${error instanceof Error ? error.message : String(error)}`,
        environment: 'local',
        timestamp: new Date().toISOString()
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadLeads = async () => {
    setIsLoading(true)
    try {
      const { GraphSharePointService } = await import('../../services/GraphSharePointService')
      const result = await GraphSharePointService.getAll()
      setLeads(result.data)
      setShowLeads(true)
    } catch (error) {
      console.error('Failed to load leads:', error)
      setTestResult({
        success: false,
        message: `Failed to load leads: ${error instanceof Error ? error.message : String(error)}`,
        environment: 'local',
        timestamp: new Date().toISOString()
      })
    } finally {
      setIsLoading(false)
    }
  }

  const createTestLead = async () => {
    setIsLoading(true)
    try {
      const { GraphSharePointService } = await import('../../services/GraphSharePointService')
      const result = await GraphSharePointService.create({
        Title: `Test Lead ${Date.now()}`,
        Customer: 'Test Customer',
        ActivityType: 'Integration',
        Status: 'Draft',
        EstimatedEffort: 10,
        EstimatedDuration: 2,
        EstimatedCost: 8000
      })
      console.log('Created test lead:', result.data)
      setTestResult({
        success: true,
        message: `Successfully created lead: ${result.data.Title}`,
        environment: 'graph-api',
        timestamp: new Date().toISOString()
      })
      // Reload leads
      await loadLeads()
    } catch (error) {
      console.error('Failed to create test lead:', error)
      setTestResult({
        success: false,
        message: `Failed to create lead: ${error instanceof Error ? error.message : String(error)}`,
        environment: 'local',
        timestamp: new Date().toISOString()
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="connection-test">
      <div className="test-header">
        <Database size={24} />
        <h2>SharePoint Connection Test (Graph API)</h2>
      </div>

      <div className="test-actions">
        <button 
          className="btn btn-primary" 
          onClick={runConnectionTest}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 size={18} className="spin" /> : <RefreshCw size={18} />}
          Test Connection
        </button>

        <button 
          className="btn btn-secondary" 
          onClick={loadLeads}
          disabled={isLoading}
        >
          Load Leads
        </button>

        <button 
          className="btn btn-secondary" 
          onClick={createTestLead}
          disabled={isLoading}
        >
          Create Test Lead
        </button>
      </div>

      {testResult && (
        <div className={`test-result ${testResult.success ? 'success' : 'error'}`}>
          <div className="result-icon">
            {testResult.success ? (
              <CheckCircle2 size={24} className="success-icon" />
            ) : (
              <XCircle size={24} className="error-icon" />
            )}
          </div>
          <div className="result-content">
            <h3>{testResult.success ? 'Connection Successful' : 'Connection Failed'}</h3>
            <p>{testResult.message}</p>
            <div className="result-meta">
              <span>Environment: <strong>{testResult.environment}</strong></span>
              <span>Timestamp: {new Date(testResult.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {showLeads && (
        <div className="leads-preview">
          <h3>Leads Data ({leads.length} records)</h3>
          <div className="leads-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Effort</th>
                  <th>Cost</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(lead => (
                  <tr key={lead.id}>
                    <td>{lead.id}</td>
                    <td>{lead.Title}</td>
                    <td>{lead.Customer}</td>
                    <td>{lead.ActivityType}</td>
                    <td>{lead.Status}</td>
                    <td>{lead.EstimatedEffort} PD</td>
                    <td>€{lead.EstimatedCost?.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="test-info">
        <h4>How it works:</h4>
        <ul>
          <li><strong>Authentication:</strong> Uses MSAL.js with Azure AD to get access tokens</li>
          <li><strong>Data Operations:</strong> Uses Microsoft Graph API to read/write SharePoint list items</li>
          <li><strong>Site:</strong> bosch.sharepoint.com/sites/msteams_5570233</li>
          <li><strong>List:</strong> MCE_Leads</li>
        </ul>
        <p className="note">
          Click "Test Connection" to authenticate and verify access to the SharePoint list.
        </p>
      </div>
    </div>
  )
}

export default ConnectionTest
