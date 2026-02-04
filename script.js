// Configuration
const ITEMS_PER_PAGE = 10;
let currentPage = 1;
let currentCategory = 'all';
let currentSearch = '';

// DOM Elements
const businessesGrid = document.getElementById('businessesGrid');
const pagination = document.getElementById('pagination');
const currentPageSpan = document.getElementById('currentPage');
const totalPagesSpan = document.getElementById('totalPages');
const totalCountSpan = document.getElementById('totalCount');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const themeSwitch = document.getElementById('themeSwitch');
const filterButtons = document.querySelectorAll('.filter-btn');

// Initialize the application
function init() {
    displayBusinesses();
    setupPagination();
    setupEventListeners();
    updateStats();
}

// Display businesses based on current filters and page
function displayBusinesses() {
    businessesGrid.innerHTML = '';
    
    const filteredBusinesses = filterBusinesses();
    const paginatedBusinesses = paginateBusinesses(filteredBusinesses);
    
    if (paginatedBusinesses.length === 0) {
        businessesGrid.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>No businesses found</h3>
                <p>Try adjusting your search or filter criteria</p>
            </div>
        `;
        return;
    }
    
    paginatedBusinesses.forEach(business => {
        const card = createBusinessCard(business);
        businessesGrid.appendChild(card);
    });
}

// Filter businesses based on category and search
function filterBusinesses() {
    return businesses.filter(business => {
        // Category filter
        if (currentCategory !== 'all' && business.category !== currentCategory) {
            return false;
        }
        
        // Search filter
        if (currentSearch) {
            const searchTerm = currentSearch.toLowerCase();
            return (
                business.name.toLowerCase().includes(searchTerm) ||
                business.address.toLowerCase().includes(searchTerm) ||
                business.category.toLowerCase().includes(searchTerm)
            );
        }
        
        return true;
    });
}

// Paginate businesses
function paginateBusinesses(businessesList) {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return businessesList.slice(startIndex, endIndex);
}

// Create a business card element
function createBusinessCard(business) {
    const card = document.createElement('div');
    card.className = 'business-card';
    
    // Parse social media JSON if exists
    let socialLinks = {};
    if (business.socialMedias) {
        try {
            socialLinks = JSON.parse(business.socialMedias);
        } catch (e) {
            console.log('Error parsing social media JSON:', e);
        }
    }
    
    // Generate star rating HTML
    let ratingHTML = '';
    if (business.rating) {
        const rating = parseFloat(business.rating);
        ratingHTML = `
            <div class="rating">
                <i class="fas fa-star"></i>
                <span>${rating}</span>
                ${business.ratingInfo ? `<span class="rating-info">${business.ratingInfo}</span>` : ''}
            </div>
        `;
    }
    
    // Determine icon based on category
    let categoryIcon = 'fas fa-utensils'; // Default for restaurant
    if (business.category === 'Hotel') categoryIcon = 'fas fa-hotel';
    if (business.category === 'Cafe') categoryIcon = 'fas fa-coffee';
    if (business.category === 'Retail') categoryIcon = 'fas fa-store';
    if (business.category === 'Non-governmental association') categoryIcon = 'fas fa-hands-helping';
    
    card.innerHTML = `
        <div class="card-header">
            <div class="category-badge">
                <i class="${categoryIcon}"></i> ${business.category}
            </div>
            <h3>${business.name}</h3>
            ${ratingHTML}
        </div>
        <div class="card-body">
            <div class="card-info">
                <p><i class="fas fa-map-marker-alt"></i> <span>${business.address}</span></p>
                ${business.openHours ? `<p><i class="fas fa-clock"></i> <span>${business.openHours}</span></p>` : ''}
                ${business.phone ? `<p><i class="fas fa-phone"></i> <span>${business.phone}</span></p>` : ''}
            </div>
            <div class="card-actions">
                <button class="view-btn" onclick="viewBusinessDetails('${business.id}')">
                    <i class="fas fa-eye"></i> View Details
                </button>
                ${business.mapUrl ? `<button class="map-btn" onclick="window.open('${business.mapUrl}', '_blank')">
                    <i class="fas fa-map"></i> Map
                </button>` : ''}
            </div>
        </div>
    `;
    
    return card;
}

// Setup pagination buttons
function setupPagination() {
    const filteredBusinesses = filterBusinesses();
    const totalPages = Math.ceil(filteredBusinesses.length / ITEMS_PER_PAGE);
    
    // Update page info
    totalPagesSpan.textContent = totalPages;
    currentPageSpan.textContent = currentPage;
    
    // Clear existing pagination
    pagination.innerHTML = '';
    
    // Create previous button
    const prevButton = document.createElement('button');
    prevButton.className = 'pagination-btn';
    prevButton.innerHTML = '<i class="fas fa-chevron-left"></i>';
    prevButton.disabled = currentPage === 1;
    prevButton.onclick = () => changePage(currentPage - 1);
    pagination.appendChild(prevButton);
    
    // Create page number buttons
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageButton = document.createElement('button');
        pageButton.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
        pageButton.textContent = i;
        pageButton.onclick = () => changePage(i);
        pagination.appendChild(pageButton);
    }
    
    // Create next button
    const nextButton = document.createElement('button');
    nextButton.className = 'pagination-btn';
    nextButton.innerHTML = '<i class="fas fa-chevron-right"></i>';
    nextButton.disabled = currentPage === totalPages;
    nextButton.onclick = () => changePage(currentPage + 1);
    pagination.appendChild(nextButton);
}

// Change current page
function changePage(page) {
    currentPage = page;
    displayBusinesses();
    setupPagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update statistics
function updateStats() {
    const filteredBusinesses = filterBusinesses();
    totalCountSpan.textContent = filteredBusinesses.length;
}

// Setup all event listeners
function setupEventListeners() {
    // Theme toggle
    themeSwitch.addEventListener('change', function() {
        if (this.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        }
    });
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        themeSwitch.checked = true;
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Search functionality
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            // Update current category
            currentCategory = this.getAttribute('data-category');
            currentPage = 1; // Reset to first page
            displayBusinesses();
            setupPagination();
            updateStats();
        });
    });
}

// Perform search
function performSearch() {
    currentSearch = searchInput.value.trim();
    currentPage = 1; // Reset to first page
    displayBusinesses();
    setupPagination();
    updateStats();
}

// View business details (would open detail page)
function viewBusinessDetails(businessId) {
    // In a real application, this would redirect to a detail page
    // For now, we'll show an alert and you can implement the detail page separately
    const business = businesses.find(b => b.id === businessId);
    if (business) {
        alert(`Details for: ${business.name}\n\nAddress: ${business.address}\nPhone: ${business.phone || 'N/A'}\nCategory: ${business.category}\n\nFull details page coming soon!`);
        
        // Uncomment this line to actually navigate to a detail page:
        // window.location.href = `details.html?id=${businessId}`;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);