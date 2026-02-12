/**
 * Microsoft Graph API SharePoint Service
 * 
 * Uses MSAL.js for authentication and Microsoft Graph API for SharePoint list operations.
 * This approach works both locally and when deployed to Power Platform.
 */

import { PublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser'

// Determine redirect URI based on environment
const getRedirectUri = () => {
  const origin = window.location.origin
  
  // Power Apps environment
  if (origin.includes('powerapps.com')) {
    return 'https://apps.powerapps.com/play/e/0481c8d6-5203-4308-a186-824cdf4f517e/app/13eb8da2-aa85-4903-a561-1fdd438303ad'
  }
  
  // Local development
  return origin
}

// Azure AD App Configuration
const msalConfig = {
  auth: {
    clientId: '71c2ad93-cfc2-4954-b519-f596f08ed6c9',
    authority: 'https://login.microsoftonline.com/0ae51e19-07c8-4e4b-bb6d-648ee58410f4',
    redirectUri: getRedirectUri(),
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  }
}

// SharePoint Configuration
const SHAREPOINT_CONFIG = {
  siteUrl: 'bosch.sharepoint.com',
  sitePath: '/sites/msteams_5570233',
  listId: '9be15101-f368-43ac-b01b-b17f0047d96e',
  listName: 'MCE_Leads'
}

// Graph API scopes
const graphScopes = ['https://graph.microsoft.com/Sites.Selected']

// MSAL instance (singleton)
let msalInstance = null

const getMsalInstance = () => {
  if (!msalInstance) {
    msalInstance = new PublicClientApplication(msalConfig)
  }
  return msalInstance
}

/**
 * Get access token for Microsoft Graph
 */
const getAccessToken = async () => {
  const msal = getMsalInstance()
  await msal.initialize()
  
  const accounts = msal.getAllAccounts()
  
  if (accounts.length > 0) {
    // Try silent token acquisition first
    try {
      const response = await msal.acquireTokenSilent({
        scopes: graphScopes,
        account: accounts[0]
      })
      return response.accessToken
    } catch (error) {
      if (error instanceof InteractionRequiredAuthError) {
        // Silent acquisition failed, need interactive login
        const response = await msal.acquireTokenPopup({
          scopes: graphScopes
        })
        return response.accessToken
      }
      throw error
    }
  } else {
    // No accounts, need to login
    const response = await msal.loginPopup({
      scopes: graphScopes
    })
    return response.accessToken
  }
}

/**
 * Get the SharePoint site ID from Graph API
 */
const getSiteId = async (accessToken) => {
  const response = await fetch(
    `https://graph.microsoft.com/v1.0/sites/${SHAREPOINT_CONFIG.siteUrl}:${SHAREPOINT_CONFIG.sitePath}`,
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  )
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to get site: ${error.error?.message || response.statusText}`)
  }
  
  const site = await response.json()
  return site.id
}

/**
 * SharePoint Lead record type
 */
export const SharePointLeadFields = {
  Title: 'Title',           // Project Name
  Customer: 'Customer',
  JiraTicket: 'JiraTicket',
  ActivityType: 'ActivityType',
  Status: 'Status',
  EstimatedEffort: 'EstimatedEffort',
  EstimatedDuration: 'EstimatedDuration',
  EstimatedCost: 'EstimatedCost',
  SelectionsJSON: 'SelectionsJSON',
  CommentsJSON: 'CommentsJSON'
}

/**
 * Graph API SharePoint Service
 */
export const GraphSharePointService = {
  /**
   * Test the connection to SharePoint via Graph API
   */
  async testConnection() {
    const timestamp = new Date().toISOString()
    
    try {
      const accessToken = await getAccessToken()
      const siteId = await getSiteId(accessToken)
      
      // Try to access the list
      const response = await fetch(
        `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${SHAREPOINT_CONFIG.listId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )
      
      if (!response.ok) {
        const error = await response.json()
        return {
          success: false,
          message: `List access failed: ${error.error?.message || response.statusText}`,
          environment: 'graph-api',
          timestamp
        }
      }
      
      const list = await response.json()
      
      return {
        success: true,
        message: `Successfully connected to SharePoint list "${list.displayName}" via Microsoft Graph API`,
        environment: 'graph-api',
        timestamp,
        details: {
          siteId,
          listId: list.id,
          listName: list.displayName,
          itemCount: list.list?.contentTypesEnabled ? 'N/A' : 'Unknown'
        }
      }
    } catch (error) {
      return {
        success: false,
        message: `Connection failed: ${error instanceof Error ? error.message : String(error)}`,
        environment: 'graph-api',
        timestamp
      }
    }
  },

  /**
   * Get all leads from the SharePoint list
   */
  async getAll() {
    const accessToken = await getAccessToken()
    const siteId = await getSiteId(accessToken)
    
    const response = await fetch(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${SHAREPOINT_CONFIG.listId}/items?expand=fields`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    )
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to get items: ${error.error?.message || response.statusText}`)
    }
    
    const result = await response.json()
    
    // Map Graph API response to our lead format
    const leads = result.value.map(item => ({
      id: item.id,
      Title: item.fields.Title,
      Customer: item.fields.Customer,
      JiraTicket: item.fields.JiraTicket,
      ActivityType: item.fields.ActivityType,
      Status: item.fields.Status,
      EstimatedEffort: item.fields.EstimatedEffort,
      EstimatedDuration: item.fields.EstimatedDuration,
      EstimatedCost: item.fields.EstimatedCost,
      SelectionsJSON: item.fields.SelectionsJSON,
      CommentsJSON: item.fields.CommentsJSON,
      Created: item.createdDateTime,
      Modified: item.lastModifiedDateTime
    }))
    
    return { data: leads }
  },

  /**
   * Get a single lead by ID
   */
  async get(id) {
    const accessToken = await getAccessToken()
    const siteId = await getSiteId(accessToken)
    
    const response = await fetch(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${SHAREPOINT_CONFIG.listId}/items/${id}?expand=fields`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    )
    
    if (!response.ok) {
      if (response.status === 404) {
        return { data: null }
      }
      const error = await response.json()
      throw new Error(`Failed to get item: ${error.error?.message || response.statusText}`)
    }
    
    const item = await response.json()
    
    return {
      data: {
        id: item.id,
        Title: item.fields.Title,
        Customer: item.fields.Customer,
        JiraTicket: item.fields.JiraTicket,
        ActivityType: item.fields.ActivityType,
        Status: item.fields.Status,
        EstimatedEffort: item.fields.EstimatedEffort,
        EstimatedDuration: item.fields.EstimatedDuration,
        EstimatedCost: item.fields.EstimatedCost,
        SelectionsJSON: item.fields.SelectionsJSON,
        CommentsJSON: item.fields.CommentsJSON,
        Created: item.createdDateTime,
        Modified: item.lastModifiedDateTime
      }
    }
  },

  /**
   * Create a new lead
   */
  async create(lead) {
    const accessToken = await getAccessToken()
    const siteId = await getSiteId(accessToken)
    
    const response = await fetch(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${SHAREPOINT_CONFIG.listId}/items`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fields: {
            Title: lead.Title,
            Customer: lead.Customer,
            JiraTicket: lead.JiraTicket || '',
            ActivityType: lead.ActivityType,
            Status: lead.Status,
            EstimatedEffort: lead.EstimatedEffort || 0,
            EstimatedDuration: lead.EstimatedDuration || 0,
            EstimatedCost: lead.EstimatedCost || 0,
            SelectionsJSON: lead.SelectionsJSON || '{}',
            CommentsJSON: lead.CommentsJSON || '{}'
          }
        })
      }
    )
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to create item: ${error.error?.message || response.statusText}`)
    }
    
    const item = await response.json()
    
    return {
      data: {
        id: item.id,
        Title: item.fields.Title,
        Customer: item.fields.Customer,
        JiraTicket: item.fields.JiraTicket,
        ActivityType: item.fields.ActivityType,
        Status: item.fields.Status,
        EstimatedEffort: item.fields.EstimatedEffort,
        EstimatedDuration: item.fields.EstimatedDuration,
        EstimatedCost: item.fields.EstimatedCost,
        SelectionsJSON: item.fields.SelectionsJSON,
        CommentsJSON: item.fields.CommentsJSON,
        Created: item.createdDateTime,
        Modified: item.lastModifiedDateTime
      }
    }
  },

  /**
   * Update an existing lead
   */
  async update(id, updates) {
    const accessToken = await getAccessToken()
    const siteId = await getSiteId(accessToken)
    
    // Build fields object only with provided updates
    const fields = {}
    if (updates.Title !== undefined) fields.Title = updates.Title
    if (updates.Customer !== undefined) fields.Customer = updates.Customer
    if (updates.JiraTicket !== undefined) fields.JiraTicket = updates.JiraTicket
    if (updates.ActivityType !== undefined) fields.ActivityType = updates.ActivityType
    if (updates.Status !== undefined) fields.Status = updates.Status
    if (updates.EstimatedEffort !== undefined) fields.EstimatedEffort = updates.EstimatedEffort
    if (updates.EstimatedDuration !== undefined) fields.EstimatedDuration = updates.EstimatedDuration
    if (updates.EstimatedCost !== undefined) fields.EstimatedCost = updates.EstimatedCost
    if (updates.SelectionsJSON !== undefined) fields.SelectionsJSON = updates.SelectionsJSON
    if (updates.CommentsJSON !== undefined) fields.CommentsJSON = updates.CommentsJSON
    
    const response = await fetch(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${SHAREPOINT_CONFIG.listId}/items/${id}/fields`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(fields)
      }
    )
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Failed to update item: ${error.error?.message || response.statusText}`)
    }
    
    // Fetch the updated item to return full data
    return this.get(id)
  },

  /**
   * Delete a lead
   */
  async delete(id) {
    const accessToken = await getAccessToken()
    const siteId = await getSiteId(accessToken)
    
    const response = await fetch(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${SHAREPOINT_CONFIG.listId}/items/${id}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    )
    
    if (!response.ok && response.status !== 204) {
      const error = await response.json()
      throw new Error(`Failed to delete item: ${error.error?.message || response.statusText}`)
    }
    
    return { success: true }
  },

  /**
   * Save estimation data for a lead (create or update)
   */
  async saveEstimation(projectInfo, selections, comments, totals, existingLeadId = null) {
    const leadData = {
      Title: projectInfo.projectName,
      Customer: projectInfo.customer,
      JiraTicket: projectInfo.jiraTicket || '',
      ActivityType: projectInfo.activityType,
      Status: 'InProgress',
      EstimatedEffort: totals.effort,
      EstimatedDuration: totals.duration,
      EstimatedCost: totals.cost,
      SelectionsJSON: JSON.stringify(selections),
      CommentsJSON: JSON.stringify(comments)
    }

    if (existingLeadId) {
      return this.update(existingLeadId, leadData)
    } else {
      return this.create(leadData)
    }
  },

  /**
   * Get current user info
   */
  async getCurrentUser() {
    const msal = getMsalInstance()
    await msal.initialize()
    const accounts = msal.getAllAccounts()
    
    if (accounts.length > 0) {
      return {
        name: accounts[0].name,
        email: accounts[0].username,
        isAuthenticated: true
      }
    }
    
    return {
      name: null,
      email: null,
      isAuthenticated: false
    }
  },

  /**
   * Logout
   */
  async logout() {
    const msal = getMsalInstance()
    await msal.initialize()
    await msal.logoutPopup()
  }
}

export default GraphSharePointService
