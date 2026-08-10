/**
 * DriveGo - Customer Dashboard Logic
 * Handles tab switching, extensions, and modal interactions in dashboard.html.
 */

document.addEventListener('DOMContentLoaded', () => {
  initDashboardTabs();
  initExtensionFlow();
  initDashboardMenu();
});

/* Off-canvas sidebar toggle (mobile / tablet only — the button is
   display:none above 768px, so this is inert on desktop). */
function initDashboardMenu() {
  const toggle = document.querySelector('.dashboard-menu-toggle');
  const sidebar = document.querySelector('.dashboard-sidebar');
  const overlay = document.querySelector('.dashboard-overlay');

  if (!toggle || !sidebar) return;

  const icon = toggle.querySelector('i');

  const setOpen = (open) => {
    sidebar.classList.toggle('is-open', open);
    if (overlay) overlay.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (icon) icon.className = open ? 'ph ph-x' : 'ph ph-list';
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    setOpen(!sidebar.classList.contains('is-open'));
  });

  if (overlay) overlay.addEventListener('click', () => setOpen(false));

  // Picking a section should reveal it, not leave the panel covering it
  sidebar.querySelectorAll('.dashboard-nav-link').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  // Reset if the viewport grows back to the docked layout
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && sidebar.classList.contains('is-open')) setOpen(false);
  });
}

function initDashboardTabs() {
  const tabLinks = document.querySelectorAll('.dashboard-nav-link');
  const tabPanes = document.querySelectorAll('.dashboard-pane');

  if (tabLinks.length === 0) return;

  tabLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow normal links like logout to work
      if (link.getAttribute('href') && !link.getAttribute('href').startsWith('#')) return;
      
      e.preventDefault();
      
      // Remove active from all
      tabLinks.forEach(l => l.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      // Add active to current
      link.classList.add('active');
      const targetId = link.getAttribute('data-target');
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });

  // Shortcuts outside the sidebar (header avatar, banner buttons) open the
  // same pane as their sidebar counterpart, keeping the nav state in sync.
  document.querySelectorAll('[data-target]:not(.dashboard-nav-link)').forEach(shortcut => {
    shortcut.addEventListener('click', (e) => {
      const link = document.querySelector(
        '.dashboard-nav-link[data-target="' + shortcut.getAttribute('data-target') + '"]'
      );
      if (!link) return;
      e.preventDefault();
      link.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function initExtensionFlow() {
  const extensionForms = document.querySelectorAll('.extension-form');
  
  extensionForms.forEach(form => {
    const newReturnDate = form.querySelector('[name="new_return_date"]');
    const pricePreview = form.querySelector('.price-preview');
    const previewAmount = form.querySelector('.preview-amount');
    
    if (!newReturnDate || !pricePreview) return;
    
    newReturnDate.addEventListener('change', () => {
      if (newReturnDate.value) {
        // Mock price calculation
        pricePreview.style.display = 'block';
        previewAmount.textContent = '₹' + (Math.floor(Math.random() * 5000) + 2000).toLocaleString();
      } else {
        pricePreview.style.display = 'none';
      }
    });
    
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      
      submitBtn.innerHTML = '<i class="ph ph-spinner-gap"></i> Processing...';
      submitBtn.disabled = true;
      
      setTimeout(() => {
        submitBtn.innerHTML = '<i class="ph ph-check"></i> Request Submitted';
        submitBtn.classList.remove('btn-primary');
        submitBtn.style.backgroundColor = 'var(--success)';
        submitBtn.style.color = '#fff';
        
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          submitBtn.classList.add('btn-primary');
          submitBtn.style.backgroundColor = '';
          form.reset();
          pricePreview.style.display = 'none';
          
          // Switch back to Active Bookings tab (mock behavior)
          const activeBookingsTab = document.querySelector('[data-target="active-bookings"]');
          if (activeBookingsTab) activeBookingsTab.click();
          
        }, 2000);
      }, 1500);
    });
  });
}
