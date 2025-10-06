// PDCC Risk Management System JavaScript

// Global variables
let risks = [];
let currentEditId = null;
let confirmCallback = null;
let charts = {};

// Sample data from the provided JSON
const sampleRisks = [
    {
        id: 1,
        statementOfIssue: "Legacy system vulnerabilities in core banking platform",
        businessImpact: "High",
        issueMitigation: "Regular security patches and vulnerability assessments",
        issueRemediation: "Migration to modern cloud-based infrastructure planned for Q2 2026",
        residualRiskRating: 2,
        actionRequired: "Complete security audit by end of Q1 and develop detailed migration roadmap",
        category: "Technology",
        owner: "IT Security Team",
        dueDate: "2026-03-31",
        status: "In Progress",
        createdDate: "2025-10-01"
    },
    {
        id: 2,
        statementOfIssue: "Regulatory compliance gaps in data privacy procedures",
        businessImpact: "High", 
        issueMitigation: "Enhanced staff training and automated compliance monitoring",
        issueRemediation: "Implementation of comprehensive GDPR compliance framework",
        residualRiskRating: 3,
        actionRequired: "Conduct full data privacy audit and update all procedures",
        category: "Compliance",
        owner: "Compliance Officer",
        dueDate: "2025-12-15",
        status: "Open",
        createdDate: "2025-09-15"
    },
    {
        id: 3,
        statementOfIssue: "Operational risk from manual payment processing",
        businessImpact: "Medium",
        issueMitigation: "Dual approval process and daily reconciliation checks",
        issueRemediation: "Automation of payment processing through RPA implementation",
        residualRiskRating: 4,
        actionRequired: "Evaluate RPA vendors and develop business case for automation",
        category: "Operational", 
        owner: "Operations Manager",
        dueDate: "2026-01-30",
        status: "Open",
        createdDate: "2025-09-20"
    }
];

const categories = ["Operational", "Financial", "Compliance", "Strategic", "Technology"];
const statuses = ["Open", "In Progress", "Mitigated", "Closed"];
const impactLevels = ["High", "Medium", "Low"];
const riskRatings = [
    {value: 1, label: "Critical"},
    {value: 2, label: "High"},
    {value: 3, label: "Medium"}, 
    {value: 4, label: "Low"},
    {value: 5, label: "Very Low"}
];

// Chart colors matching PDCC theme
const chartColors = ['#DB0011', '#FF6900', '#00A651', '#0066CC', '#9FA1A4', '#333333'];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadRisksFromStorage();
    setupNavigation();
    setupEventListeners();
    populateFilters();
    updateDashboard();
    renderRisksTable();
    updateAnalytics();
    setDefaultDate();
}

function setDefaultDate() {
    // Set minimum date to today for due date field
    const today = new Date().toISOString().split('T')[0];
    const dueDateField = document.getElementById('due-date');
    if (dueDateField) {
        dueDateField.min = today;
    }
}

// Data Management
function loadRisksFromStorage() {
    const storedRisks = localStorage.getItem('PDCC_risks');
    if (storedRisks) {
        risks = JSON.parse(storedRisks);
    } else {
        risks = [...sampleRisks];
        saveRisksToStorage();
    }
}

function saveRisksToStorage() {
    localStorage.setItem('PDCC_risks', JSON.stringify(risks));
}

function getNextId() {
    return risks.length > 0 ? Math.max(...risks.map(r => r.id)) + 1 : 1;
}

// Navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const page = e.target.getAttribute('data-page');
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    // Update navigation active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    // Show/hide pages
    document.querySelectorAll('.page-content').forEach(pageElement => {
        pageElement.classList.remove('active');
    });
    document.getElementById(`${page}-page`).classList.add('active');

    // Update content based on page
    if (page === 'dashboard') {
        updateDashboard();
    } else if (page === 'register') {
        renderRisksTable();
    } else if (page === 'analytics') {
        updateAnalytics();
    }
}

// Event Listeners
function setupEventListeners() {
    // Risk form submission
    document.getElementById('risk-form').addEventListener('submit', handleRiskSubmit);
    
    // Search functionality
    document.getElementById('search-input').addEventListener('input', debounce(filterRisks, 300));
    
    // Filter dropdowns
    document.getElementById('category-filter').addEventListener('change', filterRisks);
    document.getElementById('status-filter').addEventListener('change', filterRisks);
    
    // Table sorting
    document.querySelectorAll('[data-sort]').forEach(header => {
        header.addEventListener('click', (e) => {
            const field = e.target.getAttribute('data-sort');
            sortRisks(field);
        });
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Risk Management Functions
function showAddRiskModal() {
    currentEditId = null;
    document.getElementById('modal-title').textContent = 'Add New Risk';
    document.getElementById('risk-form').reset();
    
    // Set default due date to 30 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 30);
    document.getElementById('due-date').value = defaultDate.toISOString().split('T')[0];
    
    document.getElementById('risk-modal').classList.remove('hidden');
}

function editRisk(id) {
    const risk = risks.find(r => r.id === id);
    if (!risk) return;

    currentEditId = id;
    document.getElementById('modal-title').textContent = 'Edit Risk';
    
    // Populate form fields
    document.getElementById('statement-of-issue').value = risk.statementOfIssue;
    document.getElementById('business-impact').value = risk.businessImpact;
    document.getElementById('issue-mitigation').value = risk.issueMitigation || '';
    document.getElementById('issue-remediation').value = risk.issueRemediation || '';
    document.getElementById('residual-risk-rating').value = risk.residualRiskRating;
    document.getElementById('action-required').value = risk.actionRequired || '';
    document.getElementById('risk-category').value = risk.category;
    document.getElementById('risk-owner').value = risk.owner;
    document.getElementById('due-date').value = risk.dueDate;
    document.getElementById('status').value = risk.status;
    
    document.getElementById('risk-modal').classList.remove('hidden');
}

function deleteRisk(id) {
    const risk = risks.find(r => r.id === id);
    if (!risk) return;

    showConfirmModal(
        `Are you sure you want to delete the risk: "${risk.statementOfIssue}"?`,
        () => {
            risks = risks.filter(r => r.id !== id);
            saveRisksToStorage();
            renderRisksTable();
            updateDashboard();
            updateAnalytics();
        }
    );
}

function handleRiskSubmit(e) {
    e.preventDefault();
    
    // Get form values
    const statementOfIssue = document.getElementById('statement-of-issue').value.trim();
    const businessImpact = document.getElementById('business-impact').value;
    const riskCategory = document.getElementById('risk-category').value;
    const residualRiskRating = document.getElementById('residual-risk-rating').value;
    const riskOwner = document.getElementById('risk-owner').value.trim();
    const dueDate = document.getElementById('due-date').value;
    const status = document.getElementById('status').value;
    
    // Basic validation
    if (!statementOfIssue || !businessImpact || !riskCategory || !residualRiskRating || !riskOwner || !dueDate || !status) {
        alert('Please fill in all required fields.');
        return;
    }
    
    const formData = {
        statementOfIssue: statementOfIssue,
        businessImpact: businessImpact,
        issueMitigation: document.getElementById('issue-mitigation').value.trim(),
        issueRemediation: document.getElementById('issue-remediation').value.trim(),
        residualRiskRating: parseInt(residualRiskRating),
        actionRequired: document.getElementById('action-required').value.trim(),
        category: riskCategory,
        owner: riskOwner,
        dueDate: dueDate,
        status: status
    };

    if (currentEditId) {
        // Update existing risk
        const riskIndex = risks.findIndex(r => r.id === currentEditId);
        risks[riskIndex] = { ...risks[riskIndex], ...formData };
    } else {
        // Add new risk
        const newRisk = {
            id: getNextId(),
            ...formData,
            createdDate: new Date().toISOString().split('T')[0]
        };
        risks.push(newRisk);
    }

    saveRisksToStorage();
    closeRiskModal();
    renderRisksTable();
    updateDashboard();
    updateAnalytics();
}

function closeRiskModal() {
    document.getElementById('risk-modal').classList.add('hidden');
    currentEditId = null;
}

// Modal Management
function showConfirmModal(message, callback) {
    document.getElementById('confirm-message').textContent = message;
    confirmCallback = callback;
    document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() {
    document.getElementById('confirm-modal').classList.add('hidden');
    confirmCallback = null;
}

function confirmAction() {
    if (confirmCallback) {
        confirmCallback();
    }
    closeConfirmModal();
}

// Dashboard Functions
function updateDashboard() {
    updateMetrics();
    updateDashboardCharts();
    updateRecentActivity();
}

function updateMetrics() {
    const currentDate = new Date();
    
    const totalRisks = risks.length;
    const highPriorityRisks = risks.filter(r => r.residualRiskRating <= 2).length;
    const overdueRisks = risks.filter(r => new Date(r.dueDate) < currentDate && r.status !== 'Closed').length;
    const mitigatedRisks = risks.filter(r => r.status === 'Mitigated' || r.status === 'Closed').length;

    document.getElementById('total-risks').textContent = totalRisks;
    document.getElementById('high-priority-risks').textContent = highPriorityRisks;
    document.getElementById('overdue-risks').textContent = overdueRisks;
    document.getElementById('mitigated-risks').textContent = mitigatedRisks;
}

function updateDashboardCharts() {
    updateCategoryChart();
    updateSeverityChart();
}

function updateCategoryChart() {
    const ctx = document.getElementById('category-chart').getContext('2d');
    
    if (charts.categoryChart) {
        charts.categoryChart.destroy();
    }

    const categoryCounts = categories.map(category => 
        risks.filter(r => r.category === category).length
    );

    charts.categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: categoryCounts,
                backgroundColor: chartColors,
                borderWidth: 2,
                borderColor: '#FFFFFF'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: { size: 12 }
                    }
                }
            }
        }
    });
}

function updateSeverityChart() {
    const ctx = document.getElementById('severity-chart').getContext('2d');
    
    if (charts.severityChart) {
        charts.severityChart.destroy();
    }

    const severityCounts = riskRatings.map(rating => 
        risks.filter(r => r.residualRiskRating === rating.value).length
    );

    charts.severityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: riskRatings.map(r => r.label),
            datasets: [{
                label: 'Number of Risks',
                data: severityCounts,
                backgroundColor: ['#DC143C', '#DB0011', '#FF6900', '#FFD700', '#00A651'],
                borderWidth: 1,
                borderColor: '#FFFFFF'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function updateRecentActivity() {
    const recentRisks = risks
        .sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate))
        .slice(0, 5);

    const activityHTML = recentRisks.map(risk => `
        <div class="activity-item">
            <div class="activity-content">
                <div class="activity-title">${risk.statementOfIssue}</div>
                <div class="activity-meta">
                    ${risk.category} • ${risk.status} • Created ${formatDate(risk.createdDate)}
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('recent-activity').innerHTML = activityHTML || '<p>No recent activity</p>';
}

// Table Functions
function populateFilters() {
    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });

    // Status filter
    const statusFilter = document.getElementById('status-filter');
    statuses.forEach(status => {
        const option = document.createElement('option');
        option.value = status;
        option.textContent = status;
        statusFilter.appendChild(option);
    });
}

function renderRisksTable() {
    const tbody = document.getElementById('risks-tbody');
    const filteredRisks = getFilteredRisks();

    const html = filteredRisks.map(risk => `
        <tr>
            <td>${truncateText(risk.statementOfIssue, 60)}</td>
            <td>${risk.category}</td>
            <td><span class="impact-${risk.businessImpact.toLowerCase()}">${risk.businessImpact}</span></td>
            <td><span class="risk-rating rating-${risk.residualRiskRating}">${risk.residualRiskRating}</span></td>
            <td>${risk.owner}</td>
            <td>${formatDate(risk.dueDate)}</td>
            <td><span class="status-badge status-${risk.status.toLowerCase().replace(' ', '-')}">${risk.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-edit" onclick="editRisk(${risk.id})">Edit</button>
                    <button class="btn-action btn-delete" onclick="deleteRisk(${risk.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');

    tbody.innerHTML = html;
}

function getFilteredRisks() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const statusFilter = document.getElementById('status-filter').value;

    return risks.filter(risk => {
        const matchesSearch = !searchTerm || 
            risk.statementOfIssue.toLowerCase().includes(searchTerm) ||
            risk.owner.toLowerCase().includes(searchTerm) ||
            risk.category.toLowerCase().includes(searchTerm);
        
        const matchesCategory = !categoryFilter || risk.category === categoryFilter;
        const matchesStatus = !statusFilter || risk.status === statusFilter;

        return matchesSearch && matchesCategory && matchesStatus;
    });
}

function filterRisks() {
    renderRisksTable();
}

function sortRisks(field) {
    risks.sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];

        if (field === 'dueDate') {
            aVal = new Date(aVal);
            bVal = new Date(bVal);
        }

        if (aVal < bVal) return -1;
        if (aVal > bVal) return 1;
        return 0;
    });

    renderRisksTable();
}

// Analytics Functions
function updateAnalytics() {
    updateTrendChart();
    updateOwnerChart();
    updateOverdueAnalysis();
    updateExecutiveSummary();
}

function updateTrendChart() {
    const ctx = document.getElementById('trend-chart').getContext('2d');
    
    if (charts.trendChart) {
        charts.trendChart.destroy();
    }

    // Group risks by month
    const monthCounts = {};
    risks.forEach(risk => {
        const month = risk.createdDate.substring(0, 7); // YYYY-MM
        monthCounts[month] = (monthCounts[month] || 0) + 1;
    });

    const months = Object.keys(monthCounts).sort();
    const counts = months.map(month => monthCounts[month]);

    charts.trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months.map(m => formatMonth(m)),
            datasets: [{
                label: 'New Risks',
                data: counts,
                borderColor: '#DB0011',
                backgroundColor: 'rgba(219, 0, 17, 0.1)',
                borderWidth: 2,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

function updateOwnerChart() {
    const ctx = document.getElementById('owner-chart').getContext('2d');
    
    if (charts.ownerChart) {
        charts.ownerChart.destroy();
    }

    const ownerCounts = {};
    risks.forEach(risk => {
        ownerCounts[risk.owner] = (ownerCounts[risk.owner] || 0) + 1;
    });

    const owners = Object.keys(ownerCounts);
    const counts = owners.map(owner => ownerCounts[owner]);

    charts.ownerChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: owners,
            datasets: [{
                label: 'Number of Risks',
                data: counts,
                backgroundColor: chartColors.slice(0, owners.length),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function updateOverdueAnalysis() {
    const currentDate = new Date();
    const overdueRisks = risks.filter(r => 
        new Date(r.dueDate) < currentDate && r.status !== 'Closed'
    );

    const html = overdueRisks.length > 0 ? overdueRisks.map(risk => `
        <div class="overdue-item">
            <strong>${truncateText(risk.statementOfIssue, 50)}</strong><br>
            <small>Owner: ${risk.owner} | Due: ${formatDate(risk.dueDate)} | Status: ${risk.status}</small>
        </div>
    `).join('') : '<p>No overdue risks found.</p>';

    document.getElementById('overdue-analysis').innerHTML = html;
}

function updateExecutiveSummary() {
    const totalRisks = risks.length;
    const highRisks = risks.filter(r => r.residualRiskRating <= 2).length;
    const openRisks = risks.filter(r => r.status === 'Open').length;
    const closedRisks = risks.filter(r => r.status === 'Closed').length;
    const avgRating = totalRisks > 0 ? 
        (risks.reduce((sum, r) => sum + r.residualRiskRating, 0) / totalRisks).toFixed(1) : 0;

    const html = `
        <div class="summary-stat">
            <span class="stat-label">Total Risks</span>
            <span class="stat-value">${totalRisks}</span>
        </div>
        <div class="summary-stat">
            <span class="stat-label">High/Critical Risks</span>
            <span class="stat-value">${highRisks}</span>
        </div>
        <div class="summary-stat">
            <span class="stat-label">Open Risks</span>
            <span class="stat-value">${openRisks}</span>
        </div>
        <div class="summary-stat">
            <span class="stat-label">Closed Risks</span>
            <span class="stat-value">${closedRisks}</span>
        </div>
        <div class="summary-stat">
            <span class="stat-label">Average Risk Rating</span>
            <span class="stat-value">${avgRating}</span>
        </div>
    `;

    document.getElementById('executive-summary').innerHTML = html;
}

// Export Functions
function exportToCSV() {
    const filteredRisks = getFilteredRisks();
    const headers = [
        'ID', 'Statement of Issue', 'Business Impact', 'Category', 
        'Residual Risk Rating', 'Owner', 'Due Date', 'Status', 'Created Date'
    ];

    const csvContent = [
        headers.join(','),
        ...filteredRisks.map(risk => [
            risk.id,
            `"${risk.statementOfIssue.replace(/"/g, '""')}"`,
            risk.businessImpact,
            risk.category,
            risk.residualRiskRating,
            `"${risk.owner.replace(/"/g, '""')}"`,
            risk.dueDate,
            risk.status,
            risk.createdDate
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `PDCC_risks_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
}

function formatMonth(monthString) {
    const date = new Date(monthString + '-01');
    return date.toLocaleDateString('en-GB', { year: 'numeric', month: 'short' });
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Make functions global for onclick handlers
window.showAddRiskModal = showAddRiskModal;
window.editRisk = editRisk;
window.deleteRisk = deleteRisk;
window.closeRiskModal = closeRiskModal;
window.showConfirmModal = showConfirmModal;
window.closeConfirmModal = closeConfirmModal;
window.confirmAction = confirmAction;
window.exportToCSV = exportToCSV;