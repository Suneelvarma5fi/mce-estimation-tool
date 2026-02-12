/**
 * SharePoint Service for MCE Leads
 * 
 * This service handles CRUD operations for leads on SharePoint.
 * When running locally, it uses mock data.
 * When running on Power Platform, it uses the real SharePoint connector.
 */

// Check if we're running in Power Platform context
const isPowerPlatform = () => {
  try {
    // Power Apps code apps run in a specific context
    return typeof window !== 'undefined' && 
           window.location.hostname.includes('powerapps.com');
  } catch {
    return false;
  }
};

/**
 * SharePoint Lead record type
 */
export interface SharePointLead {
  ID?: string;
  Title: string;           // Project Name
  Customer: string;
  JiraTicket?: string;
  ActivityType: 'Integration' | 'CarveOut';
  Status: 'Draft' | 'InProgress' | 'Completed';
  EstimatedEffort: number;
  EstimatedDuration: number;
  EstimatedCost: number;
  SelectionsJSON?: string;  // JSON string of selections
  CommentsJSON?: string;    // JSON string of comments
  Created?: string;
  Modified?: string;
}

// Mock data for local development
let mockLeads: SharePointLead[] = [
  {
    ID: '1',
    Title: 'BSH Carve-Out',
    Customer: 'BSH Hausgeräte',
    JiraTicket: 'MCE-124',
    ActivityType: 'CarveOut',
    Status: 'InProgress',
    EstimatedEffort: 85,
    EstimatedDuration: 12,
    EstimatedCost: 68000,
    SelectionsJSON: '{}',
    CommentsJSON: '{}',
    Created: '2025-11-15T00:00:00Z',
    Modified: '2025-11-15T00:00:00Z'
  },
  {
    ID: '2',
    Title: 'Siemens Energy Integration',
    Customer: 'Siemens Energy',
    JiraTicket: 'MCE-121',
    ActivityType: 'Integration',
    Status: 'Completed',
    EstimatedEffort: 120,
    EstimatedDuration: 16,
    EstimatedCost: 96000,
    SelectionsJSON: '{}',
    CommentsJSON: '{}',
    Created: '2025-10-20T00:00:00Z',
    Modified: '2025-10-20T00:00:00Z'
  }
];

/**
 * Connection test result
 */
export interface ConnectionTestResult {
  success: boolean;
  message: string;
  environment: 'local' | 'powerplatform';
  timestamp: string;
}

/**
 * SharePoint Leads Service
 * Handles all CRUD operations for leads
 */
export const SharePointLeadsService = {
  /**
   * Test the SharePoint connection
   */
  async testConnection(): Promise<ConnectionTestResult> {
    const timestamp = new Date().toISOString();
    
    if (isPowerPlatform()) {
      try {
        // In Power Platform, try to import and use the generated service
        // This will be available after pac code add-data-source runs successfully
        // @ts-ignore - Generated service will exist after SharePoint list is added
        const module = await import('../generated/services/MCE_LeadsService');
        const MCE_LeadsService = module.MCE_LeadsService;
        await MCE_LeadsService.getAll();
        
        return {
          success: true,
          message: 'Successfully connected to SharePoint via Power Platform connector',
          environment: 'powerplatform',
          timestamp
        };
      } catch (error) {
        return {
          success: false,
          message: `Power Platform connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          environment: 'powerplatform',
          timestamp
        };
      }
    } else {
      // Running locally - return mock success
      return {
        success: true,
        message: 'Running in local development mode with mock data. SharePoint connection will be used when deployed to Power Platform.',
        environment: 'local',
        timestamp
      };
    }
  },

  /**
   * Get all leads
   */
  async getAll(): Promise<{ data: SharePointLead[] }> {
    if (isPowerPlatform()) {
      try {
        // @ts-ignore - Generated service will exist after SharePoint list is added
        const module = await import('../generated/services/MCE_LeadsService');
        const MCE_LeadsService = module.MCE_LeadsService;
        return await MCE_LeadsService.getAll();
      } catch (error) {
        console.warn('SharePoint service not available, using mock data:', error);
        return { data: mockLeads };
      }
    }
    
    // Local development - return mock data
    return { data: [...mockLeads] };
  },

  /**
   * Get a single lead by ID
   */
  async get(id: string): Promise<{ data: SharePointLead | null }> {
    if (isPowerPlatform()) {
      try {
        // @ts-ignore - Generated service will exist after SharePoint list is added
        const module = await import('../generated/services/MCE_LeadsService');
        const MCE_LeadsService = module.MCE_LeadsService;
        return await MCE_LeadsService.get(id);
      } catch (error) {
        console.warn('SharePoint service not available, using mock data:', error);
        const lead = mockLeads.find(l => l.ID === id);
        return { data: lead || null };
      }
    }
    
    const lead = mockLeads.find(l => l.ID === id);
    return { data: lead || null };
  },

  /**
   * Create a new lead
   */
  async create(lead: Omit<SharePointLead, 'ID' | 'Created' | 'Modified'>): Promise<{ data: SharePointLead }> {
    if (isPowerPlatform()) {
      try {
        // @ts-ignore - Generated service will exist after SharePoint list is added
        const module = await import('../generated/services/MCE_LeadsService');
        const MCE_LeadsService = module.MCE_LeadsService;
        return await MCE_LeadsService.create(lead);
      } catch (error) {
        console.warn('SharePoint service not available, using mock data:', error);
      }
    }
    
    // Local development - simulate creation
    const newLead: SharePointLead = {
      ...lead,
      ID: String(Date.now()),
      Created: new Date().toISOString(),
      Modified: new Date().toISOString()
    };
    mockLeads.push(newLead);
    console.log('[Mock SharePoint] Created lead:', newLead);
    return { data: newLead };
  },

  /**
   * Update an existing lead
   */
  async update(id: string, updates: Partial<SharePointLead>): Promise<{ data: SharePointLead }> {
    if (isPowerPlatform()) {
      try {
        // @ts-ignore - Generated service will exist after SharePoint list is added
        const module = await import('../generated/services/MCE_LeadsService');
        const MCE_LeadsService = module.MCE_LeadsService;
        return await MCE_LeadsService.update(id, updates);
      } catch (error) {
        console.warn('SharePoint service not available, using mock data:', error);
      }
    }
    
    // Local development - simulate update
    const index = mockLeads.findIndex(l => l.ID === id);
    if (index !== -1) {
      mockLeads[index] = {
        ...mockLeads[index],
        ...updates,
        Modified: new Date().toISOString()
      };
      console.log('[Mock SharePoint] Updated lead:', mockLeads[index]);
      return { data: mockLeads[index] };
    }
    throw new Error(`Lead with ID ${id} not found`);
  },

  /**
   * Delete a lead
   */
  async delete(id: string): Promise<{ success: boolean }> {
    if (isPowerPlatform()) {
      try {
        // @ts-ignore - Generated service will exist after SharePoint list is added
        const module = await import('../generated/services/MCE_LeadsService');
        const MCE_LeadsService = module.MCE_LeadsService;
        await MCE_LeadsService.delete(id);
        return { success: true };
      } catch (error) {
        console.warn('SharePoint service not available, using mock data:', error);
      }
    }
    
    // Local development - simulate deletion
    const index = mockLeads.findIndex(l => l.ID === id);
    if (index !== -1) {
      mockLeads.splice(index, 1);
      console.log('[Mock SharePoint] Deleted lead with ID:', id);
      return { success: true };
    }
    return { success: false };
  },

  /**
   * Save estimation data for a lead
   * This is a convenience method that creates or updates a lead with estimation data
   */
  async saveEstimation(
    projectInfo: {
      projectName: string;
      customer: string;
      activityType: 'Integration' | 'CarveOut';
      jiraTicket?: string;
    },
    selections: Record<string, string>,
    comments: Record<string, string>,
    totals: {
      effort: number;
      duration: number;
      cost: number;
    },
    existingLeadId?: string
  ): Promise<{ data: SharePointLead }> {
    const leadData: Omit<SharePointLead, 'ID' | 'Created' | 'Modified'> = {
      Title: projectInfo.projectName,
      Customer: projectInfo.customer,
      JiraTicket: projectInfo.jiraTicket,
      ActivityType: projectInfo.activityType,
      Status: 'InProgress',
      EstimatedEffort: totals.effort,
      EstimatedDuration: totals.duration,
      EstimatedCost: totals.cost,
      SelectionsJSON: JSON.stringify(selections),
      CommentsJSON: JSON.stringify(comments)
    };

    if (existingLeadId) {
      return this.update(existingLeadId, leadData);
    } else {
      return this.create(leadData);
    }
  }
};

export default SharePointLeadsService;
