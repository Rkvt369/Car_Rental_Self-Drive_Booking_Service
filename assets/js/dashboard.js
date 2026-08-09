/**
 * DriveGo - Customer Dashboard Logic
 * Handles tab switching, extensions, and modal interactions in dashboard.html.
 */

document.addEventListener('DOMContentLoaded', () => {
  initDashboardTabs();
  initExtensionFlow();
});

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
