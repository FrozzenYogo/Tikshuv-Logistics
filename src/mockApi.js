// Mock API for testing without SharePoint
import { CONFIG, log } from './config.js';

// Equipment categories and items
export const EQUIPMENT_CATALOG = [
    'מסך',
    'מחשב',
    'מצלמה',
    'רמקול',
    'טונר למדפסת'
];

// Printer brands
export const PRINTER_BRANDS = [
    'Brother',
    'HP',
    'Epson',
    'Pantum',
    'Lexmark'
];

// Helper functions for localStorage persistence
function loadMockDataFromStorage() {
    try {
        const stored = localStorage.getItem('tikshuv_mockData');
        if (stored) {
            const data = JSON.parse(stored);
            // Check if stored data has the expected number of requests (at least 7)
            if (data.requests && data.requests.length < 7) {
                console.log('Old mock data detected, clearing localStorage...');
                localStorage.removeItem('tikshuv_mockData');
                return null;
            }
            return data;
        }
    } catch (error) {
        console.warn('Failed to load mock data from localStorage:', error);
    }
    return null;
}

function saveMockDataToStorage() {
    try {
        localStorage.setItem('tikshuv_mockData', JSON.stringify(mockData));
    } catch (error) {
        console.warn('Failed to save mock data to localStorage:', error);
    }
}

// Mock data storage
let mockData = loadMockDataFromStorage() || {
    currentUserId: 1,
    users: [
        { Id: 1, Title: 'ישראל ישראלי', isAdmin: false, Department: 'מחלקת הפיתוח', Rank: 'מתכנת' },
        { Id: 2, Title: 'מנהל המערכת', isAdmin: true, Department: 'מחלקת IT', Rank: 'מנהל' },
        { Id: 3, Title: 'שרה כהן', isAdmin: false, Department: 'משאבי אנוש', Rank: 'רכזת' },
        { Id: 4, Title: 'דוד לוי', isAdmin: false, Department: 'מחלקת הפיתוח', Rank: 'מפתח בכיר' },
        { Id: 5, Title: 'רחל אביב', isAdmin: false, Department: 'מחלקת השיווק', Rank: 'מנהלת פרויקטים' }
    ],
    requests: [
        {
            Id: 1,
            Title: 'ציוד לעובד חדש - יחידת הפיתוח',
            Created: new Date('2025-11-20').toISOString(),
            RequestStatus: 'ממתין',
            Author: { Id: 1, Title: 'ישראל ישראלי' },
            SharedWith: []
        },
        {
            Id: 2,
            Title: 'החלפת ציוד ישן בחדר ישיבות',
            Created: new Date('2025-11-18').toISOString(),
            RequestStatus: 'מאושר',
            Author: { Id: 1, Title: 'ישראל ישראלי' },
            SharedWith: []
        },
        {
            Id: 3,
            Title: 'ציוד למשרד חדש - קומה 3',
            Created: new Date('2025-11-15').toISOString(),
            RequestStatus: 'נדחה',
            Author: { Id: 1, Title: 'ישראל ישראלי' },
            SharedWith: []
        },
        {
            Id: 4,
            Title: 'שדרוג מחשבים לצוות הגרפיקה',
            Created: new Date('2025-11-22').toISOString(),
            RequestStatus: 'מאושר חלקית',
            Author: { Id: 1, Title: 'ישראל ישראלי' },
            SharedWith: []
        },
        {
            Id: 5,
            Title: 'ציוד לקמפיין שיווקי חדש',
            Created: new Date('2025-11-21').toISOString(),
            RequestStatus: 'ממתין',
            Author: { Id: 5, Title: 'רחל אביב' },
            SharedWith: ['ישראל ישראלי']
        },
        {
            Id: 6,
            Title: 'מצלמות ומיקרופונים לייצור תוכן',
            Created: new Date('2025-11-19').toISOString(),
            RequestStatus: 'מאושר',
            Author: { Id: 5, Title: 'רחל אביב' },
            SharedWith: ['ישראל ישראלי', 'דוד לוי']
        },
        {
            Id: 7,
            Title: 'עדכון עמדות עבודה למחלקת השיווק',
            Created: new Date('2025-11-17').toISOString(),
            RequestStatus: 'ממתין',
            Author: { Id: 5, Title: 'רחל אביב' },
            SharedWith: []
        }
    ],
    items: [
        { Id: 1, Title: 'מחשב', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 1 },
        { Id: 2, Title: 'מחשב', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 1 },
        { Id: 3, Title: 'מחשב', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 1 },
        { Id: 4, Title: 'מסך', Quantity: 2, ItemStatus: 'מאושר', ParentRequestId: 2 },
        { Id: 5, Title: 'מצלמה', Quantity: 1, ItemStatus: 'מאושר', ParentRequestId: 2 },
        { Id: 6, Title: 'רמקול', Quantity: 2, ItemStatus: 'נדחה', ParentRequestId: 3 },
        { Id: 7, Title: 'מצלמה', Quantity: 3, ItemStatus: 'נדחה', ParentRequestId: 3 },
        { Id: 8, Title: 'מחשב', Quantity: 3, ItemStatus: 'מאושר', ParentRequestId: 4 },
        { Id: 9, Title: 'מסך', Quantity: 2, ItemStatus: 'נדחה', ParentRequestId: 4 },
        { Id: 10, Title: 'טונר למדפסת', Quantity: 5, ItemStatus: 'מאושר', ParentRequestId: 4 },
        { Id: 11, Title: 'מחשב', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 5 },
        { Id: 12, Title: 'מסך', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 5 },
        { Id: 13, Title: 'מצלמה', Quantity: 2, ItemStatus: 'מאושר', ParentRequestId: 6 },
        { Id: 14, Title: 'מצלמה', Quantity: 3, ItemStatus: 'מאושר', ParentRequestId: 6 },
        { Id: 15, Title: 'רמקול', Quantity: 2, ItemStatus: 'מאושר', ParentRequestId: 6 },
        { Id: 16, Title: 'מחשב', Quantity: 4, ItemStatus: 'ממתין', ParentRequestId: 7 },
        { Id: 17, Title: 'מסך', Quantity: 4, ItemStatus: 'ממתין', ParentRequestId: 7 }
    ],
    nextRequestId: 8,
    nextItemId: 18
};

// Mock SharePoint global object - simulates SharePoint's _spPageContextInfo
// This would be automatically available in real SharePoint
const defaultUser = mockData.users.find(u => u.isAdmin === (CONFIG.defaultUser === 'admin'));
mockData.currentUserId = defaultUser.Id;

window._spPageContextInfo = {
    webAbsoluteUrl: window.location.origin,
    userId: defaultUser.Id, // Current user ID from SharePoint
    userDisplayName: defaultUser.Title // Current user display name from SharePoint
};

// Helper function to simulate API delay
function delay(ms = CONFIG.apiDelay) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Mock fetch interceptor
const originalFetch = window.fetch;
window.fetch = async function(url, options = {}) {
    // Only intercept if we're in mock mode
    if (CONFIG.environment !== 'mock') {
        return originalFetch.apply(this, arguments);
    }
    
    // Check if this is a SharePoint API call
    if (url.includes('/_api/')) {
        await delay(); // Simulate network delay
        
        // Parse the endpoint
        const endpoint = url.split('/_api')[1];
        
        // Mock response for context info (Form Digest)
        if (endpoint.includes('/contextinfo')) {
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: {
                        GetContextWebInformation: {
                            FormDigestValue: 'mock-form-digest-' + Date.now()
                        }
                    }
                })
            };
        }
        
        // Mock response for checking admin group
        if (endpoint.includes('/sitegroups/getbyname')) {
            const currentUser = mockData.users.find(u => u.Id === mockData.currentUserId);
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: {
                        results: currentUser.isAdmin ? [{ Id: currentUser.Id }] : []
                    }
                })
            };
        }
        
        // Mock response for user profile properties
        if (endpoint.includes('SP.UserProfiles.PeopleManager/GetMyProperties')) {
            const currentUser = mockData.users.find(u => u.Id === mockData.currentUserId);
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: {
                        UserProfileProperties: {
                            results: [
                                { Key: 'Department', Value: currentUser.Department || 'לא צוין' },
                                { Key: 'Title', Value: currentUser.Rank || 'לא צוין' }
                            ]
                        }
                    }
                })
            };
        }
        
        // Mock response for creating a new request (check POST first)
        if (endpoint.includes("getbytitle('EquipmentRequests')/items") && options.method === 'POST') {
            const body = JSON.parse(options.body);
            const currentUser = mockData.users.find(u => u.Id === mockData.currentUserId);
            
            // Parse SharedWith if it's a string, or use empty array
            const sharedWith = body.SharedWith ? JSON.parse(body.SharedWith) : [];
            
            const newRequest = {
                Id: mockData.nextRequestId++,
                Title: body.Title,
                Created: new Date().toISOString(),
                RequestStatus: body.RequestStatus,
                Author: { Id: currentUser.Id, Title: currentUser.Title },
                SharedWith: sharedWith  // Store as array internally
            };
            mockData.requests.unshift(newRequest); // Add to beginning of array
            saveMockDataToStorage(); // Persist changes
            
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: {
                        ...newRequest,
                        SharedWith: JSON.stringify(sharedWith)  // Return as JSON string for consistency
                    }
                })
            };
        }
        
        // Mock response for getting requests (GET only)
        if (endpoint.includes("getbytitle('EquipmentRequests')/items") && !options.method) {
            let results = [...mockData.requests];
            
            // Apply filter if user is not admin
            if (endpoint.includes(`Author/Id eq ${mockData.currentUserId}`)) {
                const currentUser = mockData.users.find(u => u.Id === mockData.currentUserId);
                if (!currentUser.isAdmin) {
                    results = results.filter(r => r.Author.Id === mockData.currentUserId);
                }
            }
            
            // Add createdDate for sorting and convert SharedWith to JSON string
            results = results.map(r => ({
                ...r,
                createdDate: new Date(r.Created),
                SharedWith: JSON.stringify(r.SharedWith || [])
            }));
            
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: { results }
                })
            };
        }
        
        // Mock response for getting all site users
        if (endpoint.includes('/web/siteusers')) {
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: { 
                        results: mockData.users.map(u => ({ Id: u.Id, Title: u.Title }))
                    }
                })
            };
        }
        
        // Mock response for getting request items
        if (endpoint.includes("getbytitle('RequestItems')/items")) {
            const match = endpoint.match(/ParentRequestId eq (\d+)/);
            if (match) {
                const requestId = parseInt(match[1]);
                const results = mockData.items.filter(item => item.ParentRequestId === requestId);
                return {
                    ok: true,
                    status: 200,
                    json: async () => ({
                        d: { results }
                    })
                };
            }
        }
        
        // Mock response for creating a new request item
        if (endpoint.includes("getbytitle('RequestItems')/items") && options.method === 'POST') {
            const body = JSON.parse(options.body);
            const newItem = {
                Id: mockData.nextItemId++,
                Title: body.Title,
                Quantity: body.Quantity,
                ItemStatus: body.ItemStatus,
                ParentRequestId: body.ParentRequestId
            };
            mockData.items.push(newItem);
            saveMockDataToStorage(); // Persist changes
            
            return {
                ok: true,
                status: 200,
                json: async () => ({
                    d: newItem
                })
            };
        }
        
        // Mock response for updating an item status
        if (endpoint.includes("getbytitle('RequestItems')/items(") && options.headers?.['X-HTTP-Method'] === 'MERGE') {
            const match = endpoint.match(/items\((\d+)\)/);
            if (match) {
                const itemId = parseInt(match[1]);
                const body = JSON.parse(options.body);
                const item = mockData.items.find(i => i.Id === itemId);
                if (item) {
                    item.ItemStatus = body.ItemStatus;
                    saveMockDataToStorage(); // Persist changes
                }
                return {
                    ok: true,
                    status: 204 // No content for MERGE operations
                };
            }
        }
        
        // Mock response for updating a request status
        if (endpoint.includes("getbytitle('EquipmentRequests')/items(") && options.headers?.['X-HTTP-Method'] === 'MERGE') {
            const match = endpoint.match(/items\((\d+)\)/);
            if (match) {
                const requestId = parseInt(match[1]);
                const body = JSON.parse(options.body);
                const request = mockData.requests.find(r => r.Id === requestId);
                if (request) {
                    request.RequestStatus = body.RequestStatus;
                    saveMockDataToStorage(); // Persist changes
                }
                return {
                    ok: true,
                    status: 204 // No content for MERGE operations
                };
            }
        }
        
        // Mock response for deleting a request
        if (endpoint.includes("getbytitle('EquipmentRequests')/items(") && options.headers?.['X-HTTP-Method'] === 'DELETE') {
            const match = endpoint.match(/items\((\d+)\)/);
            if (match) {
                const requestId = parseInt(match[1]);
                // Remove the request
                const requestIndex = mockData.requests.findIndex(r => r.Id === requestId);
                if (requestIndex !== -1) {
                    mockData.requests.splice(requestIndex, 1);
                }
                // Remove all items associated with this request
                mockData.items = mockData.items.filter(item => item.ParentRequestId !== requestId);
                saveMockDataToStorage(); // Persist changes
                return {
                    ok: true,
                    status: 204 // No content for DELETE operations
                };
            }
        }
        
        // If no mock matched, return error
        console.warn('Unhandled mock API call:', endpoint);
        return {
            ok: false,
            status: 404,
            json: async () => ({
                error: { message: { value: 'Mock API: Endpoint not implemented' } }
            })
        };
    }
    
    // For non-SharePoint URLs, use original fetch
    return originalFetch.apply(this, arguments);
};

// Export mock data for testing purposes
export { mockData };

// Debug function to check mock data state
window.checkMockData = () => {
    console.log('Current mock data state:');
    console.log('Requests:', mockData.requests.map(r => `${r.Id}: ${r.RequestStatus}`));
    console.log('Items:', mockData.items.map(i => `${i.Id} (req ${i.ParentRequestId}): ${i.ItemStatus}`));
    return mockData;
};

// Switch between user and admin (call from console)
window.switchToAdmin = () => {
    switchMockUser(true);
    location.reload();
};

window.switchToUser = () => {
    switchMockUser(false);
    location.reload();
};

// Add function to switch user (for testing)
export function switchMockUser(isAdmin = false) {
    const user = mockData.users.find(u => u.isAdmin === isAdmin);
    if (user) {
        mockData.currentUserId = user.Id;
        window._spPageContextInfo.userId = user.Id;
        window._spPageContextInfo.userDisplayName = user.Title;
        log(`Switched to user: ${user.Title} (Admin: ${user.isAdmin})`, 'success');
        return user;
    }
}

// Add function to reset mock data
export function resetMockData() {
    mockData.requests = [
        {
            Id: 1,
            Title: 'ציוד לעובד חדש - יחידת הפיתוח',
            Created: new Date('2025-11-20').toISOString(),
            RequestStatus: 'ממתין',
            Author: { Id: 1, Title: 'ישראל ישראלי' }
        },
        {
            Id: 2,
            Title: 'החלפת ציוד ישן בחדר ישיבות',
            Created: new Date('2025-11-18').toISOString(),
            RequestStatus: 'מאושר',
            Author: { Id: 1, Title: 'ישראל ישראלי' }
        },
        {
            Id: 3,
            Title: 'ציוד למשרד חדש - קומה 3',
            Created: new Date('2025-11-15').toISOString(),
            RequestStatus: 'נדחה',
            Author: { Id: 1, Title: 'ישראל ישראלי' }
        },
        {
            Id: 4,
            Title: 'שדרוג מחשבים לצוות הגרפיקה',
            Created: new Date('2025-11-22').toISOString(),
            RequestStatus: 'מאושר חלקית',
            Author: { Id: 1, Title: 'ישראל ישראלי' }
        }
    ];
    mockData.items = [
        { Id: 1, Title: 'מחשב נייד Dell Latitude', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 1 },
        { Id: 2, Title: 'עכבר Logitech MX Master', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 1 },
        { Id: 3, Title: 'מקלדת מכנית Keychron K8', Quantity: 1, ItemStatus: 'ממתין', ParentRequestId: 1 },
        { Id: 4, Title: 'מסך Dell 27 אינץ 4K', Quantity: 2, ItemStatus: 'מאושר', ParentRequestId: 2 },
        { Id: 5, Title: 'מקרן Epson EB-2250U', Quantity: 1, ItemStatus: 'מאושר', ParentRequestId: 2 },
        { Id: 6, Title: 'רמקולים Logitech Z623', Quantity: 2, ItemStatus: 'נדחה', ParentRequestId: 3 },
        { Id: 7, Title: 'מצלמת רשת Logitech Brio 4K', Quantity: 3, ItemStatus: 'נדחה', ParentRequestId: 3 },
        { Id: 8, Title: 'מחשב תחנת עבודה HP Z4', Quantity: 3, ItemStatus: 'מאושר', ParentRequestId: 4 },
        { Id: 9, Title: 'מסך LG 32 אינץ UltraWide', Quantity: 2, ItemStatus: 'נדחה', ParentRequestId: 4 },
        { Id: 10, Title: 'טונר HP CF410A שחור', Quantity: 5, ItemStatus: 'מאושר', ParentRequestId: 4 }
    ];
    mockData.nextRequestId = 5;
    mockData.nextItemId = 11;
    saveMockDataToStorage(); // Persist reset
    log('Mock data reset to initial state', 'success');
}

if (CONFIG.environment === 'mock') {
    log('Mock API active', 'success');
    log(`User: ${window._spPageContextInfo.userDisplayName}`, 'info');
    console.log('%cSwitch users: %cswitchToAdmin()%c or %cswitchToUser()', 
        'color: #666', 'color: #4CAF50; font-weight: bold', 'color: #666',
        'color: #2196F3; font-weight: bold');
}
