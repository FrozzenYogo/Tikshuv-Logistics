// ========================================
// CONFIGURATION - Change these settings
// ========================================

export const CONFIG = {
    // Switch between 'mock' (testing) or 'sharepoint' (production)
    environment: 'mock',
    
    // Mock API delay in milliseconds
    apiDelay: 0,
    
    // Default user: 'user' or 'admin'
    defaultUser: 'admin'
};

// Helper to log messages
export function log(message, type = 'info') {
    const colors = { info: '#2196F3', success: '#4CAF50', error: '#F44336' };
    console.log(`%c[App] ${message}`, `color: ${colors[type] || colors.info}`);
}
