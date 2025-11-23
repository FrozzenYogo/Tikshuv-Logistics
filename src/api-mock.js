// Mock API for local development (simulates SharePoint API)
// This file provides dummy data so the application can run locally without SharePoint

// Mock data storage
let mockRequests = [
    {
        id: 1,
        reason: 'ציוד למשרד חדש',
        status: 'ממתין',
        author: 'ישראל ישראלי',
        created: new Date('2025-11-20').toLocaleDateString('he-IL'),
        authorId: 1
    },
    {
        id: 2,
        reason: 'החלפת ציוד ישן',
        status: 'מאושר',
        author: 'שרה כהן',
        created: new Date('2025-11-19').toLocaleDateString('he-IL'),
        authorId: 2
    },
    {
        id: 3,
        reason: 'ציוד לאירוע מיוחד',
        status: 'נדחה',
        author: 'דוד לוי',
        created: new Date('2025-11-18').toLocaleDateString('he-IL'),
        authorId: 3
    },
    {
        id: 4,
        reason: 'ציוד למעבדה',
        status: 'מאושר חלקית',
        author: 'רחל אברהם',
        created: new Date('2025-11-17').toLocaleDateString('he-IL'),
        authorId: 4
    },
    {
        id: 5,
        reason: 'ציוד למחלקת IT',
        status: 'ממתין',
        author: 'משה ישראלי',
        created: new Date('2025-11-16').toLocaleDateString('he-IL'),
        authorId: 5
    }
];

let mockItems = [
    { id: 1, title: 'מחשב נייד', quantity: 2, status: 'ממתין', parentRequestId: 1 },
    { id: 2, title: 'עכבר', quantity: 2, status: 'ממתין', parentRequestId: 1 },
    { id: 3, title: 'מקלדת', quantity: 2, status: 'ממתין', parentRequestId: 1 },
    
    { id: 4, title: 'מסך מחשב', quantity: 3, status: 'מאושר', parentRequestId: 2 },
    { id: 5, title: 'כיסא משרדי', quantity: 3, status: 'מאושר', parentRequestId: 2 },
    
    { id: 6, title: 'מקרן', quantity: 1, status: 'נדחה', parentRequestId: 3 },
    { id: 7, title: 'רמקולים', quantity: 2, status: 'נדחה', parentRequestId: 3 },
    
    { id: 8, title: 'מיקרוסקופ', quantity: 2, status: 'מאושר', parentRequestId: 4 },
    { id: 9, title: 'צנטריפוגה', quantity: 1, status: 'נדחה', parentRequestId: 4 },
    { id: 10, title: 'כפפות מעבדה', quantity: 100, status: 'מאושר', parentRequestId: 4 },
    
    { id: 11, title: 'שרת', quantity: 1, status: 'ממתין', parentRequestId: 5 },
    { id: 12, title: 'נתב רשת', quantity: 2, status: 'ממתין', parentRequestId: 5 },
    { id: 13, title: 'כבלי רשת', quantity: 50, status: 'ממתין', parentRequestId: 5 }
];

// Mock user (simulates _spPageContextInfo)
const mockCurrentUser = {
    id: 1,
    name: 'ישראל ישראלי',
    isAdmin: false // Change to true to test admin view
};

let nextRequestId = 6;
let nextItemId = 14;

/**
 * בודק אם המשתמש הנוכחי חבר בקבוצת המנהלים.
 */
export async function checkIsCurrentUserAdmin() {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return mockCurrentUser.isAdmin;
}

/**
 * מחזיר את פרטי המשתמש הנוכחי.
 */
export async function getCurrentUser() {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
        id: mockCurrentUser.id,
        name: mockCurrentUser.name,
        isAdmin: await checkIsCurrentUserAdmin()
    };
}

/**
 * מחזיר את רשימת הבקשות.
 */
export async function getRequests(isAdmin) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (isAdmin) {
        return [...mockRequests];
    } else {
        // Filter to show only current user's requests
        return mockRequests.filter(req => req.authorId === mockCurrentUser.id);
    }
}

/**
 * מחזיר את הפריטים המשויכים לבקשה ספציפית.
 */
export async function getRequestItems(requestId) {
    await new Promise(resolve => setTimeout(resolve, 150));
    return mockItems.filter(item => item.parentRequestId === requestId);
}

/**
 * שולח בקשה חדשה.
 */
export async function submitNewRequest(reason, items) {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newRequest = {
        id: nextRequestId++,
        reason: reason,
        status: 'ממתין',
        author: mockCurrentUser.name,
        created: new Date().toLocaleDateString('he-IL'),
        authorId: mockCurrentUser.id
    };
    
    mockRequests.unshift(newRequest);
    
    // Create items
    items.forEach(item => {
        mockItems.push({
            id: nextItemId++,
            title: item.name,
            quantity: item.quantity,
            status: 'ממתין',
            parentRequestId: newRequest.id
        });
    });
    
    return newRequest;
}

/**
 * מעדכן סטטוס של פריט בודד.
 */
export async function updateItemStatus(itemId, newStatus) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const item = mockItems.find(i => i.id === itemId);
    if (item) {
        item.status = newStatus;
    }
}

/**
 * מעדכן את הסטטוס של הבקשה הראשית.
 */
export async function updateRequestStatus(requestId, newStatus) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const request = mockRequests.find(r => r.id === requestId);
    if (request) {
        request.status = newStatus;
    }
}
