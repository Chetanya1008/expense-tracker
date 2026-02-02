/**
 * EXPENSE TRACKER - MAIN APPLICATION
 * Clean, modular JavaScript with proper error handling
 */

// ============================================
// STATE MANAGEMENT
// ============================================
const state = {
  expenses: [],
  filteredExpenses: [],
  currentMonth: '',
  currentCategory: 'All'
};

// ============================================
// CATEGORY ICONS MAPPING
// ============================================
const categoryIcons = {
  'Food': '🍔',
  'Travel': '✈️',
  'Rent': '🏠',
  'Shopping': '🛒',
  'Entertainment': '🎬',
  'Health': '💊',
  'Other': '📌'
};

// ============================================
// DOM ELEMENTS
// ============================================
const elements = {
  form: document.getElementById('expenseForm'),
  expensesList: document.getElementById('expensesList'),
  alertMessage: document.getElementById('alertMessage'),
  totalExpenses: document.getElementById('totalExpenses'),
  monthlyExpenses: document.getElementById('monthlyExpenses'),
  topCategory: document.getElementById('topCategory'),
  monthFilter: document.getElementById('monthFilter'),
  categoryFilter: document.getElementById('categoryFilter'),
  currentDate: document.getElementById('currentDate'),
  dateInput: document.getElementById('date')
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

async function initializeApp() {
  // Set current date
  setCurrentDate();
  
  // Set today's date as default in date input
  elements.dateInput.valueAsDate = new Date();
  
  // Generate month filter options
  generateMonthOptions();
  
  // Fetch and display expenses
  await fetchExpenses();
  
  // Fetch and display statistics
  await fetchStats();
  
  // Setup event listeners
  setupEventListeners();
}

// ============================================
// DATE UTILITIES
// ============================================
function setCurrentDate() {
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  const today = new Date().toLocaleDateString('en-US', options);
  elements.currentDate.textContent = today;
}

function generateMonthOptions() {
  const currentDate = new Date();
  const monthsToShow = 12;
  
  for (let i = 0; i < monthsToShow; i++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    const monthValue = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthText = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const option = document.createElement('option');
    option.value = monthValue;
    option.textContent = monthText;
    elements.monthFilter.appendChild(option);
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
  // Form submission
  elements.form.addEventListener('submit', handleFormSubmit);
  
  // Filter changes
  elements.monthFilter.addEventListener('change', handleFilterChange);
  elements.categoryFilter.addEventListener('change', handleFilterChange);
}

// ============================================
// API FUNCTIONS
// ============================================
async function fetchExpenses() {
  try {
    showLoading();
    
    const url = new URL(window.API_CONFIG.ENDPOINTS.EXPENSES);
    
    // Add filters if selected
    if (state.currentMonth) {
      url.searchParams.append('month', state.currentMonth);
    }
    if (state.currentCategory !== 'All') {
      url.searchParams.append('category', state.currentCategory);
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch expenses');
    }
    
    const data = await response.json();
    state.expenses = data.data || [];
    state.filteredExpenses = state.expenses;
    
    renderExpenses();
  } catch (error) {
    console.error('Error fetching expenses:', error);
    showAlert('Failed to load expenses. Please check your connection.', 'error');
    renderEmptyState();
  }
}

async function fetchStats() {
  try {
    const response = await fetch(window.API_CONFIG.ENDPOINTS.STATS);
    
    if (!response.ok) {
      throw new Error('Failed to fetch statistics');
    }
    
    const data = await response.json();
    
    if (data.success) {
      updateStats(data.data);
    }
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
}

async function addExpense(expenseData) {
  try {
    const response = await fetch(window.API_CONFIG.ENDPOINTS.EXPENSES, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(expenseData)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to add expense');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
}

async function deleteExpense(expenseId) {
  try {
    const response = await fetch(`${window.API_CONFIG.ENDPOINTS.EXPENSES}/${expenseId}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete expense');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
}

// ============================================
// FORM HANDLING
// ============================================
async function handleFormSubmit(e) {
  e.preventDefault();
  
  // Get form data
  const formData = new FormData(elements.form);
  const expenseData = {
    title: formData.get('title').trim(),
    amount: parseFloat(formData.get('amount')),
    category: formData.get('category'),
    date: formData.get('date')
  };
  
  // Validate
  if (!expenseData.title) {
    showAlert('Please enter a title', 'error');
    return;
  }
  
  if (!expenseData.amount || expenseData.amount <= 0) {
    showAlert('Please enter a valid amount', 'error');
    return;
  }
  
  if (!expenseData.category) {
    showAlert('Please select a category', 'error');
    return;
  }
  
  try {
    // Disable submit button
    const submitBtn = elements.form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Adding...';
    
    // Add expense
    await addExpense(expenseData);
    
    // Show success message
    showAlert('Expense added successfully! 🎉', 'success');
    
    // Reset form
    elements.form.reset();
    elements.dateInput.valueAsDate = new Date();
    
    // Refresh data
    await fetchExpenses();
    await fetchStats();
    
    // Re-enable submit button
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span class="btn-text">Add Expense</span><span class="btn-icon">→</span>';
  } catch (error) {
    showAlert(error.message, 'error');
    
    // Re-enable submit button
    const submitBtn = elements.form.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span class="btn-text">Add Expense</span><span class="btn-icon">→</span>';
  }
}

// ============================================
// FILTER HANDLING
// ============================================
async function handleFilterChange() {
  state.currentMonth = elements.monthFilter.value;
  state.currentCategory = elements.categoryFilter.value;
  
  await fetchExpenses();
}

// ============================================
// DELETE HANDLING
// ============================================
async function handleDeleteExpense(expenseId) {
  if (!confirm('Are you sure you want to delete this expense?')) {
    return;
  }
  
  try {
    await deleteExpense(expenseId);
    showAlert('Expense deleted successfully', 'success');
    
    // Refresh data
    await fetchExpenses();
    await fetchStats();
  } catch (error) {
    showAlert(error.message, 'error');
  }
}

// ============================================
// RENDERING FUNCTIONS
// ============================================
function renderExpenses() {
  if (state.filteredExpenses.length === 0) {
    renderEmptyState();
    return;
  }
  
  const expensesHTML = state.filteredExpenses.map(expense => {
    const icon = categoryIcons[expense.category] || categoryIcons['Other'];
    
    return `
      <div class="expense-item">
        <div class="expense-info">
          <div class="expense-category-icon">${icon}</div>
          <div class="expense-details">
            <h3 class="expense-title">${escapeHtml(expense.title)}</h3>
            <div class="expense-meta">
              <span class="expense-category">${expense.category}</span>
              <span class="expense-date">${formatDate(expense.date)}</span>
            </div>
          </div>
        </div>
        <div class="expense-actions">
          <span class="expense-amount">${formatCurrency(expense.amount)}</span>
          <button class="btn-delete" onclick="handleDeleteExpense('${expense._id}')">
            Delete
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  elements.expensesList.innerHTML = expensesHTML;
}

function renderEmptyState() {
  elements.expensesList.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">📝</div>
      <h3 class="empty-title">No expenses found</h3>
      <p class="empty-text">
        ${state.currentMonth || state.currentCategory !== 'All' 
          ? 'Try adjusting your filters' 
          : 'Start tracking by adding your first expense'}
      </p>
    </div>
  `;
}

function showLoading() {
  elements.expensesList.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
    </div>
  `;
}

function updateStats(stats) {
  elements.totalExpenses.textContent = formatCurrency(stats.total);
  elements.monthlyExpenses.textContent = formatCurrency(stats.monthly);
  elements.topCategory.textContent = stats.topCategory;
}

// ============================================
// ALERT SYSTEM
// ============================================
function showAlert(message, type) {
  elements.alertMessage.textContent = message;
  elements.alertMessage.className = `alert alert-${type}`;
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    elements.alertMessage.className = 'alert alert-hidden';
  }, 5000);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// ============================================
// EXPOSE FUNCTIONS GLOBALLY FOR EVENT HANDLERS
// ============================================
window.handleDeleteExpense = handleDeleteExpense;