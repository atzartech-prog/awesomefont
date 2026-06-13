// App State and Cache
let appIcons = [];
let cardElements = []; // Caches card DOM elements and metadata for instant filtering
let currentTheme = 'dark';
let activeCategory = 'all';
let copyFormat = 'html'; // 'html', 'class', 'unicode'

// DOM Elements
const iconsGrid = document.getElementById('iconsGrid');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearch');
const statsCount = document.getElementById('statsCount');
const themeToggleBtn = document.getElementById('themeToggle');
const categoriesContainer = document.getElementById('categoriesContainer');
const formatBtns = document.querySelectorAll('.format-btn');
const toastContainer = document.getElementById('toastContainer');
const noResultsState = document.getElementById('noResultsState');

// 1. Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  setupTheme();
  setupKeyboardShortcuts();
  await loadIcons();
  setupEventListeners();
});

// 2. Load and Render Icons
async function loadIcons() {
  try {
    // Show a small loader in the grid initially
    iconsGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><i class="fa-solid fa-spinner fa-spin" style="font-size: 2.5rem; color: var(--accent-primary);"></i><p style="margin-top: 1rem; color: var(--text-secondary);">Memuat data icon...</p></div>';
    
    // Check if preloaded from script tag (essential for file:// protocol compatibility)
    if (window.iconsData && Array.isArray(window.iconsData) && window.iconsData.length > 0) {
      appIcons = window.iconsData;
    } else {
      // Fallback to fetch icons.json (useful for custom web server setups)
      const response = await fetch('icons.json');
      if (!response.ok) throw new Error('Failed to load icons.json');
      appIcons = await response.json();
    }
    
    renderCategories();
    renderIconsGrid();
    filterIcons(); // Set initial search stats and display state
  } catch (error) {
    console.error('Initialization error:', error);
    iconsGrid.innerHTML = `
      <div class="no-results">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <h3>Gagal Memuat Data</h3>
        <p>Terjadi kesalahan saat memuat database icon. Silakan segarkan halaman.</p>
        <p style="color: var(--text-muted); font-family: var(--font-mono); font-size: 0.8rem; margin-top: 0.75rem; background: rgba(0,0,0,0.15); padding: 0.5rem; border-radius: 6px; border: 1px solid rgba(255,255,255,0.05); max-width: 90%; word-break: break-all;">Detail Error: ${error.message}</p>
        <button onclick="window.location.reload()" class="category-pill active" style="margin-top: 1rem; display: inline-flex; border: none;">Segarkan</button>
      </div>`;
  }
}

// 3. Render Category Tabs Dynamically
function renderCategories() {
  // Extract unique categories from JSON data
  const categories = ['all', ...new Set(appIcons.map(item => item.category))];
  
  // Category Icons Map
  const categoryIcons = {
    'all': 'fa-solid fa-grip',
    'General & UI': 'fa-solid fa-house',
    'Technology & Devices': 'fa-solid fa-laptop',
    'Business & Commerce': 'fa-solid fa-briefcase',
    'Communication & Media': 'fa-solid fa-comments',
    'Navigation & Location': 'fa-solid fa-compass',
    'Design & Creative': 'fa-solid fa-palette',
    'Arrows & Navigation': 'fa-solid fa-angles-right',
    'Medical & Health': 'fa-solid fa-heart-pulse',
    'Education & Science': 'fa-solid fa-graduation-cap',
    'Nature & Weather & Food': 'fa-solid fa-sun',
    'Brands & Socials': 'fa-solid fa-share-nodes',
    'Open Source': 'fa-solid fa-code-fork',
    'Linux': 'fa-brands fa-linux',
    'Hacker': 'fa-solid fa-user-secret',
    'DIY': 'fa-solid fa-screwdriver-wrench',
    'Oprek': 'fa-solid fa-microchip',
    'Indonesia': 'fa-solid fa-flag'
  };

  categoriesContainer.innerHTML = '';
  
  categories.forEach(cat => {
    const pill = document.createElement('button');
    pill.className = `category-pill ${cat === 'all' ? 'active' : ''}`;
    pill.dataset.category = cat;
    
    const displayName = cat === 'all' ? 'Semua' : cat;
    const iconClass = categoryIcons[cat] || 'fa-solid fa-icons';
    
    pill.innerHTML = `<i class="${iconClass}"></i>${displayName}`;
    
    pill.addEventListener('click', () => {
      document.querySelectorAll('.category-pill').forEach(btn => btn.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = cat;
      filterIcons();
    });
    
    categoriesContainer.appendChild(pill);
  });
}

// 4. Pre-render Grid & Setup DOM Caching
function renderIconsGrid() {
  iconsGrid.innerHTML = '';
  cardElements = []; // Reset cache
  
  // Document Fragment for fast DOM insertion
  const fragment = document.createDocumentFragment();
  
  appIcons.forEach((icon, index) => {
    const card = document.createElement('div');
    card.className = 'icon-card';
    card.dataset.index = index;
    
    // Set up tags searchable string
    const searchString = [
      icon.name, 
      icon.category, 
      icon.prefix, 
      icon.unicode, 
      ...(icon.tags || [])
    ].join(' ').toLowerCase();
    
    card.innerHTML = `
      <span class="icon-category-tag">${icon.category.split(' ')[0]}</span>
      <div class="icon-preview-box">
        <i class="${icon.class}"></i>
      </div>
      <div class="icon-name">${icon.name}</div>
      <div class="copy-badge-code" id="code-display-${index}">${getFormattedCode(icon, copyFormat)}</div>
      <div class="card-quick-actions">
        <button class="quick-action-btn" data-action="html" title="Salin tag HTML">&lt;i&gt;</button>
        <button class="quick-action-btn" data-action="class" title="Salin Class">Class</button>
        <button class="quick-action-btn" data-action="unicode" title="Salin CSS Unicode">CSS</button>
      </div>
    `;
    
    // Add Click listener to the main card for primary copy
    card.addEventListener('click', (e) => {
      // Don't trigger if clicked on action drawer buttons
      if (e.target.closest('.card-quick-actions')) return;
      handleCopy(icon, copyFormat);
    });
    
    // Add Click listeners to action buttons
    card.querySelectorAll('.quick-action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const actionType = btn.dataset.action;
        handleCopy(icon, actionType);
      });
    });
    
    // Add to fragment
    fragment.appendChild(card);
    
    // Cache the reference for sub-millisecond filtering
    cardElements.push({
      element: card,
      searchIndex: searchString,
      category: icon.category,
      iconData: icon,
      codeDisplay: card.querySelector('.copy-badge-code')
    });
  });
  
  iconsGrid.appendChild(fragment);
}

// 5. High Performance Filtering
function filterIcons() {
  const query = searchInput.value.toLowerCase().trim();
  let visibleCount = 0;
  
  cardElements.forEach(card => {
    const matchesCategory = activeCategory === 'all' || card.category === activeCategory;
    const matchesSearch = query === '' || card.searchIndex.includes(query);
    
    if (matchesCategory && matchesSearch) {
      card.element.classList.remove('hidden');
      visibleCount++;
    } else {
      card.element.classList.add('hidden');
    }
  });
  
  // Toggle Clear button visibility
  if (query.length > 0) {
    clearSearchBtn.classList.add('visible');
  } else {
    clearSearchBtn.classList.remove('visible');
  }
  
  // Update Statistics
  statsCount.textContent = visibleCount;
  
  // Toggle No Results View
  if (visibleCount === 0) {
    noResultsState.classList.remove('hidden');
  } else {
    noResultsState.classList.add('hidden');
  }
}

// 6. Setup Theme System
function setupTheme() {
  try {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      currentTheme = savedTheme;
    } else {
      currentTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
  } catch (e) {
    console.warn('LocalStorage is blocked, fallback to dark mode:', e);
    currentTheme = 'dark';
  }
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeUI();
}

function updateThemeUI() {
  if (currentTheme === 'light') {
    themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    themeToggleBtn.title = 'Ubah ke Mode Gelap';
  } else {
    themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    themeToggleBtn.title = 'Ubah ke Mode Terang';
  }
}

// 7. Clipboard and Code Formatting Utility
function getFormattedCode(icon, format) {
  switch(format) {
    case 'html':
      return `<i class="${icon.class}"></i>`;
    case 'class':
      return icon.class;
    case 'unicode':
      return `\\${icon.unicode}`;
    default:
      return icon.class;
  }
}

// Update the code preview on all cards when format changes
function updateCardPreviews() {
  cardElements.forEach(card => {
    card.codeDisplay.textContent = getFormattedCode(card.iconData, copyFormat);
  });
}

async function handleCopy(icon, format) {
  const textToCopy = getFormattedCode(icon, format);
  
  try {
    await navigator.clipboard.writeText(textToCopy);
    showToast(icon, format, textToCopy);
  } catch (err) {
    // Fallback if Clipboard API fails (e.g., in non-secure local environments)
    const textarea = document.createElement('textarea');
    textarea.value = textToCopy;
    textarea.style.position = 'fixed'; // Prevent scrolling
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast(icon, format, textToCopy);
    } catch (fallbackErr) {
      console.error('Failed to copy text: ', fallbackErr);
    }
    document.body.removeChild(textarea);
  }
}

// 8. Custom Toast System
function showToast(icon, format, copiedText) {
  // Limit active toasts to avoid clutter
  if (toastContainer.children.length >= 3) {
    toastContainer.removeChild(toastContainer.firstChild);
  }
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  
  let formatLabel = '';
  switch(format) {
    case 'html': formatLabel = 'Tag HTML'; break;
    case 'class': formatLabel = 'Class Name'; break;
    case 'unicode': formatLabel = 'CSS Unicode'; break;
  }
  
  // Escape HTML tags for safe UI injection
  const displayCopiedText = copiedText.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  
  toast.innerHTML = `
    <i class="fa-solid fa-circle-check toast-success-icon"></i>
    <div class="toast-content">
      <span class="toast-title">Disalin (${formatLabel})</span>
      <span class="toast-message">Kode <span class="toast-code">${displayCopiedText}</span> tersalin ke clipboard!</span>
    </div>
  `;
  
  toastContainer.appendChild(toast);
  
  // Auto remove after 2.5s
  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 2500);
}

// 9. Event Listeners Config
function setupEventListeners() {
  // Search Events
  searchInput.addEventListener('input', filterIcons);
  
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchInput.focus();
    filterIcons();
  });
  
  // Theme Toggle Event
  themeToggleBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    try {
      localStorage.setItem('theme', currentTheme);
    } catch (e) {
      console.warn('LocalStorage write permission denied:', e);
    }
    updateThemeUI();
  });
  
  // Format Selector Tabs
  formatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      formatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      copyFormat = btn.dataset.format;
      updateCardPreviews();
    });
  });
}

// 10. Keyboard Navigation Shortcuts
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Focus search input when "/" is pressed (unless writing in input)
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
    
    // Clear & blur search when "Escape" is pressed
    if (e.key === 'Escape') {
      if (searchInput.value !== '') {
        searchInput.value = '';
        filterIcons();
      }
      searchInput.blur();
    }
  });
}
