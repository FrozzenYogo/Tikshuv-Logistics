// קובץ זה אחראי על כל מה שקשור ל-DOM: רינדור תצוגות, עדכון אלמנטים וטיפול באירועים.
import * as api from './api.js';
import { showToast, Loader } from './utils.js';
import { EQUIPMENT_CATALOG, PRINTER_BRANDS } from './mockApi.js';

const appRoot = document.getElementById('app-root');
let currentUser = null;
let currentFilters = { searchTerm: '', statuses: [], sort: 'newest' };

// --- פונקציות ניהול מצב פנימי ---

export function setCurrentUser(user) {
    currentUser = user;
}

// --- פונקציות רינדור עיקריות ---

export async function renderDashboard() {
    appRoot.innerHTML = ''; // ניקוי המסך לפני הצגת תוכן חדש
    const template = document.getElementById('dashboard-template').content.cloneNode(true);
    appRoot.appendChild(template);
    
    // הגדרות כלליות לדשבורד
    appRoot.querySelector('#dashboard-title').textContent = currentUser.isAdmin ? 'כלל הבקשות במערכת' : 'הבקשות שלי';
    const newRequestBtn = appRoot.querySelector('#new-request-btn');
    if (currentUser.isAdmin) {
        newRequestBtn.style.display = 'none'; // מנהל לא מגיש בקשות
        setupAdminFilters();
    } else {
        newRequestBtn.addEventListener('click', renderNewRequestForm);
    }

    const gridContainer = appRoot.querySelector('#requests-grid-container');
    const loader = new Loader(gridContainer);
    loader.show();
    
    try {
        const requests = await api.getRequests(currentUser.isAdmin);
        const filteredRequests = await applyFilters(requests);
        
        gridContainer.innerHTML = ''; // ניקוי הספינר לאחר שהמידע הגיע
        if (filteredRequests.length === 0) {
            gridContainer.innerHTML = `<p>לא נמצאו בקשות.</p>`;
        } else {
            for (let index = 0; index < filteredRequests.length; index++) {
                const req = filteredRequests[index];
                const card = await renderRequestCard(req);
                card.style.animationDelay = `${index * 50}ms`; // אנימציה מדורגת
                gridContainer.appendChild(card);
            }
        }
        
        // Fetch and display shared requests for regular users
        if (!currentUser.isAdmin) {
            const sharedRequests = await api.getSharedRequests();
            const sharedSection = appRoot.querySelector('#shared-requests-section');
            const sharedGrid = appRoot.querySelector('#shared-requests-grid');
            
            if (sharedRequests.length > 0) {
                sharedSection.style.display = 'block';
                sharedGrid.innerHTML = '';
                for (let index = 0; index < sharedRequests.length; index++) {
                    const req = sharedRequests[index];
                    const card = await renderRequestCard(req);
                    card.style.animationDelay = `${index * 50}ms`;
                    sharedGrid.appendChild(card);
                }
            }
        }
    } catch (error) {
        gridContainer.innerHTML = `<p style="color: red;">אירעה שגיאה בטעינת המידע.</p>`;
        showToast(`שגיאה: ${error.message}`, 'error');
    }
}

export async function renderModal(requestId) {
    try {
        const items = await api.getRequestItems(requestId);
        // בשביל לקבל את שאר הפרטים, נצטרך לקרוא שוב ל-API הראשי ולמצוא את הבקשה
        const allRequests = await api.getRequests(currentUser.isAdmin);
        let requestData = allRequests.find(r => r.id === requestId);
        
        // If not found in own requests, check shared requests (for non-admin users)
        if (!requestData && !currentUser.isAdmin) {
            const sharedRequests = await api.getSharedRequests();
            requestData = sharedRequests.find(r => r.id === requestId);
        }
        
        if (!requestData) throw new Error("לא ניתן למצוא את פרטי הבקשה.");

        const template = document.getElementById('request-modal-template').content.cloneNode(true);
        const modalOverlay = template.querySelector('.modal-overlay');

        modalOverlay.querySelector('.modal-title').textContent = `מזהה בקשה: ${requestData.id}`;
        modalOverlay.querySelector('.modal-author').textContent = requestData.author;
        modalOverlay.querySelector('.modal-date').textContent = requestData.created;
        modalOverlay.querySelector('.modal-reason').textContent = requestData.reason;
        
        // Display shared users if any
        if (requestData.sharedWith && requestData.sharedWith.length > 0) {
            const sharedSection = modalOverlay.querySelector('.modal-shared-users-section');
            const sharedUsersEl = modalOverlay.querySelector('.modal-shared-users');
            sharedSection.style.display = 'block';
            // Ensure sharedWith is an array before calling join
            const sharedArray = Array.isArray(requestData.sharedWith) ? requestData.sharedWith : [];
            sharedUsersEl.textContent = sharedArray.join(', ');
        }

        const tableBody = modalOverlay.querySelector('.items-table tbody');
        tableBody.innerHTML = '';
        if (items.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="3">לא נמצאו פריטים עבור בקשה זו.</td></tr>`;
        } else {
            items.forEach(item => tableBody.appendChild(createItemRow(item, currentUser.isAdmin)));
        }

        if (currentUser.isAdmin) {
            // Add event listeners to status buttons after rows are in DOM
            const statusButtons = tableBody.querySelectorAll('.status-btn');
            statusButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const row = btn.closest('tr');
                    const buttons = row.querySelectorAll('.status-btn');
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    row.dataset.status = btn.dataset.status;
                });
            });
            
            setupAdminModalActions(modalOverlay, requestId, items, tableBody);
        }

        const closeModal = () => {
            modalOverlay.remove();
            // Only refresh if admin made changes, not on regular close
        };
        setupModalCloseHandlers(modalOverlay, closeModal);
        
        // Setup delete button - show for both admin and request author
        const deleteBtn = modalOverlay.querySelector('#delete-request-btn');
        if (currentUser.isAdmin || requestData.author === currentUser.name) {
            deleteBtn.style.display = 'block';
            deleteBtn.addEventListener('click', async () => {
                if (confirm('האם אתה בטוח שברצונך למחוק בקשה זו?')) {
                    try {
                        await api.deleteRequest(requestId);
                        showToast('הבקשה נמחקה בהצלחה', 'success');
                        closeModal();
                        renderDashboard();
                    } catch (error) {
                        showToast(`שגיאה במחיקת הבקשה: ${error.message}`, 'error');
                    }
                }
            });
        }

        document.body.appendChild(modalOverlay);
    } catch (error) {
        showToast(`שגיאה בטעינת פרטי הבקשה: ${error.message}`, 'error');
    }
}

export async function renderNewRequestForm() {
    const template = document.getElementById('new-request-form-template').content.cloneNode(true);
    const modalOverlay = template.querySelector('.modal-overlay');
    
    const closeModal = () => {
        modalOverlay.remove();
    };
    
    modalOverlay.querySelector('.modal-close-btn').addEventListener('click', closeModal);
    modalOverlay.querySelector('#cancel-btn').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    
    document.addEventListener('keydown', function onEsc(e) {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', onEsc);
        }
    });
    
    modalOverlay.querySelector('#add-item-btn').addEventListener('click', addFormItemRow);
    modalOverlay.querySelector('#new-request-form').addEventListener('submit', handleFormSubmit);
    
    document.body.appendChild(modalOverlay);
    
    // Populate available users for sharing
    await populateAvailableUsers();
    setupSharedUsersHandling();
    
    addFormItemRow(); // הוספת שורת פריט ראשונה
}

// --- פונקציות עזר לרינדור ---

async function renderRequestCard(req) {
    const template = document.getElementById('request-card-template').content.cloneNode(true);
    const card = template.querySelector('.request-card');
    
    card.querySelector('.request-author').textContent = req.author;
    card.querySelector('.request-reason').textContent = req.reason;
    card.querySelector('.request-id').textContent = `מזהה בקשה: ${req.id}`;
    card.querySelector('.request-date').textContent = req.created;
    
    const statusEl = card.querySelector('.request-status');
    statusEl.textContent = req.status;
    statusEl.dataset.status = req.status;
    
    // Fetch and display categories
    try {
        const items = await api.getRequestItems(req.id);
        if (items.length > 0) {
            const categoriesEl = card.querySelector('.request-categories');
            // Extract unique category names from items
            const categories = [...new Set(items.map(item => {
                // Remove brand info from toner items to get just the category
                const title = item.title;
                if (title.includes('טונר למדפסת')) {
                    return 'טונר למדפסת';
                }
                // For other items, try to extract category from title
                return title;
            }))];
            
            if (categories.length > 0) {
                categoriesEl.style.display = 'block';
                categoriesEl.textContent = `פריטים: ${categories.slice(0, 3).join(', ')}${categories.length > 3 ? '...' : ''}`;
            }
        }
    } catch (error) {
        console.error('Error fetching items for card:', error);
    }
    
    // Display shared users if any
    if (req.sharedWith && Array.isArray(req.sharedWith) && req.sharedWith.length > 0) {
        const sharedUsersEl = card.querySelector('.request-shared-users');
        sharedUsersEl.style.display = 'block';
        sharedUsersEl.textContent = `שותף עם: ${req.sharedWith.join(', ')}`;
    }
    
    // Make card clickable for both users and admins
    card.classList.add('clickable');
    card.dataset.requestId = req.id;
    
    return card;
}

function createItemRow(item, isAdmin) {
    const row = document.createElement('tr');
    row.dataset.itemId = item.id;
    row.dataset.status = item.status;
    
    const statusCellContent = isAdmin
        ? `<div class="status-buttons" data-item-id="${item.id}">
                <button class="status-btn status-btn-approve ${item.status === 'מאושר' ? 'active' : ''}" data-status="מאושר" title="אשר">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </button>
                <button class="status-btn status-btn-pending ${item.status === 'ממתין' ? 'active' : ''}" data-status="ממתין" title="ממתין">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                </button>
                <button class="status-btn status-btn-reject ${item.status === 'נדחה' ? 'active' : ''}" data-status="נדחה" title="דחה">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
           </div>`
        : `<span class="request-status" data-status="${item.status}">${item.status}</span>`;

    row.innerHTML = `<td>${item.title}</td><td>${item.quantity}</td><td>${statusCellContent}</td>`;
    
    return row;
}

function addFormItemRow() {
    const list = document.getElementById('items-list');
    const itemRow = document.createElement('div');
    itemRow.className = 'item-row';
    
    // Build category options
    let categoryOptions = '<option value="">בחר קטגוריה...</option>';
    EQUIPMENT_CATALOG.forEach(category => {
        categoryOptions += `<option value="${category}">${category}</option>`;
    });
    
    itemRow.innerHTML = `
        <select class="item-category" required>
            ${categoryOptions}
        </select>
        <div class="printer-details" style="display: none;">
            <select class="printer-brand" disabled>
                <option value="">בחר יצרן...</option>
            </select>
        </div>
        <input type="number" value="1" min="1" class="item-quantity" required>
        <button type="button" class="remove-item-btn" title="הסר פריט">&times;</button>`;
    
    list.appendChild(itemRow);
    
    const categorySelect = itemRow.querySelector('.item-category');
    const printerDetails = itemRow.querySelector('.printer-details');
    const printerBrandSelect = itemRow.querySelector('.printer-brand');
    
    // When category changes
    categorySelect.addEventListener('change', () => {
        const category = categorySelect.value;
        
        if (category === 'טונר למדפסת') {
            // Show printer brand selector
            printerDetails.style.display = 'block';
            printerBrandSelect.disabled = false;
            printerBrandSelect.innerHTML = '<option value="">בחר יצרן...</option>';
            PRINTER_BRANDS.forEach(brand => {
                printerBrandSelect.innerHTML += `<option value="${brand}">${brand}</option>`;
            });
        } else {
            printerDetails.style.display = 'none';
            printerBrandSelect.disabled = true;
        }
    });
    
    itemRow.querySelector('.remove-item-btn').addEventListener('click', () => itemRow.remove());
}

// --- לוגיקת אירועים וסינון ---

function setupAdminFilters() {
    const filtersContainer = appRoot.querySelector('#dashboard-filters-container');
    filtersContainer.style.display = 'flex';
    const searchInput = appRoot.querySelector('#search-input');
    
    // Main filter button and dropdown
    const mainFilterBtn = appRoot.querySelector('#main-filter-btn');
    const mainFilterDropdown = appRoot.querySelector('#main-filter-dropdown');
    const filterBadge = appRoot.querySelector('#filter-badge');
    
    // Category elements
    const filterCategories = mainFilterDropdown.querySelectorAll('.filter-category');
    
    // Get checkboxes
    const statusCheckboxes = mainFilterDropdown.querySelectorAll('.status-filter');
    const itemsCheckboxes = mainFilterDropdown.querySelectorAll('.items-filter');
    
    // Sort filter dropdown
    const sortFilterBtn = appRoot.querySelector('#sort-filter-btn');
    const sortFilterDropdown = appRoot.querySelector('#sort-filter-dropdown');
    const sortOptions = sortFilterDropdown.querySelectorAll('.sort-option');
    
    // Restore previous filters
    searchInput.value = currentFilters.searchTerm;
    statusCheckboxes.forEach(cb => {
        cb.checked = currentFilters.statuses.includes(cb.value);
    });
    if (!currentFilters.items) currentFilters.items = [];
    itemsCheckboxes.forEach(cb => {
        cb.checked = currentFilters.items.includes(cb.value);
    });
    updateFilterBadge();
    
    // Toggle main filter dropdown
    mainFilterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        mainFilterDropdown.style.display = mainFilterDropdown.style.display === 'none' ? 'block' : 'none';
        sortFilterDropdown.style.display = 'none';
    });
    
    // Handle category click to expand/collapse
    filterCategories.forEach(category => {
        category.addEventListener('click', (e) => {
            e.stopPropagation();
            const categoryType = category.dataset.category;
            const subItems = mainFilterDropdown.querySelector(`.filter-sub-items[data-parent="${categoryType}"]`);
            
            // Toggle display
            if (subItems.style.display === 'none') {
                subItems.style.display = 'block';
                category.classList.add('expanded');
            } else {
                subItems.style.display = 'none';
                category.classList.remove('expanded');
            }
        });
    });
    
    // Toggle sort dropdown
    sortFilterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sortFilterDropdown.style.display = sortFilterDropdown.style.display === 'none' ? 'block' : 'none';
        mainFilterDropdown.style.display = 'none';
    });
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
        mainFilterDropdown.style.display = 'none';
        sortFilterDropdown.style.display = 'none';
    });
    
    // Prevent dropdown from closing when clicking inside
    mainFilterDropdown.addEventListener('click', (e) => e.stopPropagation());
    sortFilterDropdown.addEventListener('click', (e) => e.stopPropagation());
    
    // Prevent labels from closing dropdown
    const allLabels = mainFilterDropdown.querySelectorAll('label');
    allLabels.forEach(label => {
        label.addEventListener('click', (e) => e.stopPropagation());
    });
    
    // Handle status checkbox changes
    statusCheckboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            currentFilters.statuses = Array.from(statusCheckboxes)
                .filter(checkbox => checkbox.checked)
                .map(checkbox => checkbox.value);
            updateFilterBadge();
            const gridContainer = appRoot.querySelector('#requests-grid-container');
            updateRequestsDisplay(gridContainer);
        });
    });
    
    // Handle items checkbox changes
    itemsCheckboxes.forEach(cb => {
        cb.addEventListener('change', () => {
            currentFilters.items = Array.from(itemsCheckboxes)
                .filter(checkbox => checkbox.checked)
                .map(checkbox => checkbox.value);
            updateFilterBadge();
            const gridContainer = appRoot.querySelector('#requests-grid-container');
            updateRequestsDisplay(gridContainer);
        });
    });
    
    // Handle sort option selection
    sortOptions.forEach(option => {
        option.addEventListener('click', () => {
            currentFilters.sort = option.dataset.value;
            sortFilterDropdown.style.display = 'none';
            renderDashboard();
        });
    });
    
    // Handle search input with debounce
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        currentFilters.searchTerm = searchInput.value;
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const gridContainer = appRoot.querySelector('#requests-grid-container');
            updateRequestsDisplay(gridContainer);
        }, 300); // Wait 300ms after user stops typing
    });
    
    function updateFilterBadge() {
        const count = currentFilters.statuses.length + (currentFilters.items ? currentFilters.items.length : 0);
        if (count > 0) {
            filterBadge.textContent = count;
            filterBadge.style.display = 'inline-block';
        } else {
            filterBadge.style.display = 'none';
        }
    }
    
    async function updateRequestsDisplay(gridContainer) {
        try {
            const requests = await api.getRequests(currentUser.isAdmin);
            const filteredRequests = await applyFilters(requests);
            
            gridContainer.innerHTML = '';
            if (filteredRequests.length === 0) {
                gridContainer.innerHTML = `<p>לא נמצאו בקשות.</p>`;
            } else {
                for (let index = 0; index < filteredRequests.length; index++) {
                    const req = filteredRequests[index];
                    const card = await renderRequestCard(req);
                    card.style.animationDelay = `${index * 50}ms`;
                    gridContainer.appendChild(card);
                }
            }
        } catch (error) {
            console.error('Error updating requests display:', error);
        }
    }
}

async function applyFilters(requests) {
    if (!currentUser.isAdmin) return requests;

    const { searchTerm, statuses, items, sort } = currentFilters;
    let filtered = requests;

    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(r => {
            const sharedWithStr = r.sharedWith ? r.sharedWith.join(' ').toLowerCase() : '';
            return r.id.toString().includes(term) ||
                r.reason.toLowerCase().includes(term) ||
                r.author.toLowerCase().includes(term) ||
                sharedWithStr.includes(term);
        });
    }
    if (statuses.length > 0) {
        filtered = filtered.filter(r => statuses.includes(r.status));
    }
    
    // Filter by items if selected
    if (items && items.length > 0) {
        const filteredByItems = [];
        for (const r of filtered) {
            try {
                const requestItems = await api.getRequestItems(r.id);
                if (requestItems.some(item => items.includes(item.title))) {
                    filteredByItems.push(r);
                }
            } catch (error) {
                console.error('Error filtering by items:', error);
            }
        }
        filtered = filteredByItems;
    }
    
    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
        if (sort === 'newest') {
            return b.createdDate - a.createdDate; // Sort by date, newest first
        } else {
            return a.createdDate - b.createdDate; // Sort by date, oldest first
        }
    });
    
    return filtered;
}

function setupAdminModalActions(modalOverlay, requestId, items, tableBody) {
    modalOverlay.querySelector('.modal-actions').style.display = 'flex';
    modalOverlay.querySelector('.bulk-actions').style.display = 'flex';
    
    // Store original statuses for cancel functionality
    const originalStatuses = new Map();
    const rows = tableBody.querySelectorAll('tr[data-item-id]');
    rows.forEach(row => {
        originalStatuses.set(row.dataset.itemId, row.dataset.status);
    });
    
    // Approve all button - just updates button states
    modalOverlay.querySelector('#approve-all-btn').addEventListener('click', () => {
        rows.forEach(row => {
            const buttons = row.querySelectorAll('.status-btn');
            buttons.forEach(btn => btn.classList.remove('active'));
            row.querySelector('.status-btn-approve').classList.add('active');
            row.dataset.status = 'מאושר';
        });
    });
    
    // Reject all button - just updates button states
    modalOverlay.querySelector('#reject-all-btn').addEventListener('click', () => {
        rows.forEach(row => {
            const buttons = row.querySelectorAll('.status-btn');
            buttons.forEach(btn => btn.classList.remove('active'));
            row.querySelector('.status-btn-reject').classList.add('active');
            row.dataset.status = 'נדחה';
        });
    });
    
    // Save button - saves all changes
    modalOverlay.querySelector('#save-btn').addEventListener('click', async () => {
        const updates = [];
        // Re-query rows to get current state
        const currentRows = tableBody.querySelectorAll('tr[data-item-id]');
        currentRows.forEach(row => {
            const itemId = parseInt(row.dataset.itemId);
            const newStatus = row.dataset.status;
            const originalStatus = originalStatuses.get(row.dataset.itemId);
            if (originalStatus !== newStatus) {
                updates.push(api.updateItemStatus(itemId, newStatus));
            }
        });
        
        if (updates.length === 0) {
            showToast('אין שינויים לשמירה');
            return;
        }
        
        try {
            showToast('שומר שינויים...');
            await Promise.all(updates);
            await updateParentRequestStatus(requestId);
            showToast('השינויים נשמרו בהצלחה', 'success');
            modalOverlay.remove();
            renderDashboard();
        } catch (error) {
            showToast(`שגיאה בשמירת השינויים: ${error.message}`, 'error');
        }
    });
    
    // Cancel button - closes modal without saving
    modalOverlay.querySelector('#modal-cancel-btn').addEventListener('click', () => {
        modalOverlay.remove();
    });
}

async function updateParentRequestStatus(requestId) {
    const items = await api.getRequestItems(requestId);
    let newStatus;
    if (items.every(i => i.status === 'מאושר')) newStatus = 'מאושר';
    else if (items.every(i => i.status === 'נדחה')) newStatus = 'נדחה';
    else newStatus = 'מאושר חלקית';

    await api.updateRequestStatus(requestId, newStatus);
}

function setupModalCloseHandlers(modalOverlay, closeModalCallback) {
    modalOverlay.querySelector('.modal-close-btn').addEventListener('click', closeModalCallback);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModalCallback();
    });
    document.addEventListener('keydown', function onEsc(e) {
        if (e.key === 'Escape') {
            closeModalCallback();
            document.removeEventListener('keydown', onEsc);
        }
    });
}

async function handleFormSubmit(event) {
    event.preventDefault();
    const reason = document.getElementById('request-reason-input').value.trim();
    const items = [];
    document.querySelectorAll('.item-row').forEach(row => {
        const category = row.querySelector('.item-category').value;
        let name = category;
        
        // For printers, include brand
        if (category === 'טונר למדפסת') {
            const brand = row.querySelector('.printer-brand').value;
            if (brand) {
                name = `טונר למדפסת ${brand}`;
            }
        }
        
        const quantity = parseInt(row.querySelector('.item-quantity').value);
        if (category && quantity > 0) items.push({ name, quantity });
    });
    
    // Get shared users
    const sharedUserIds = [];
    document.querySelectorAll('.selected-user-tag').forEach(tag => {
        sharedUserIds.push(parseInt(tag.dataset.userId));
    });

    if (!reason || items.length === 0) {
        showToast("יש למלא סיבה ולפחות פריט אחד.", "error");
        return;
    }
    
    // השבתת כפתור השליחה למניעת לחיצות כפולות
    event.target.querySelector('button[type="submit"]').disabled = true;
    showToast('שולח בקשה...');

    try {
        await api.submitNewRequest(reason, items, sharedUserIds);
        showToast('הבקשה נשלחה בהצלחה!', 'success');
        document.querySelector('.modal-overlay')?.remove();
        renderDashboard();
    } catch (error) {
        showToast(`שגיאה בשליחת הבקשה: ${error.message}`, 'error');
        event.target.querySelector('button[type="submit"]').disabled = false;
    }
}

// --- Helper functions for shared users ---

async function populateAvailableUsers() {
    try {
        const users = await api.getAllUsers();
        const select = document.getElementById('shared-users-input');
        select.innerHTML = '<option value="">בחר משתמש...</option>';
        
        // Exclude current user from the list
        users.filter(u => u.id !== currentUser.id).forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = user.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

function setupSharedUsersHandling() {
    const select = document.getElementById('shared-users-input');
    const container = document.getElementById('selected-shared-users');
    
    select.addEventListener('change', (e) => {
        const userId = e.target.value;
        const userName = e.target.options[e.target.selectedIndex].text;
        
        if (userId) {
            // Check if user already added
            if (document.querySelector(`.selected-user-tag[data-user-id="${userId}"]`)) {
                showToast('משתמש זה כבר נוסף', 'error');
                e.target.value = '';
                return;
            }
            
            // Create tag
            const tag = document.createElement('span');
            tag.className = 'selected-user-tag';
            tag.dataset.userId = userId;
            tag.innerHTML = `
                ${userName}
                <button type="button" class="remove-user-btn" title="הסר">&times;</button>
            `;
            
            tag.querySelector('.remove-user-btn').addEventListener('click', () => {
                tag.remove();
            });
            
            container.appendChild(tag);
            e.target.value = '';
        }
    });
}