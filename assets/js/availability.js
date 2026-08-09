/**
 * DriveGo - Availability Checker Logic
 * Handles the logic for date-range validation across forms.
 */

document.addEventListener('DOMContentLoaded', () => {
  initAvailabilityCheckers();
});

function initAvailabilityCheckers() {
  const forms = document.querySelectorAll('.availability-form');
  
  forms.forEach(form => {
    const pickupDateInput = form.querySelector('[name="pickup_date"]');
    const returnDateInput = form.querySelector('[name="return_date"]');
    const submitBtn = form.querySelector('[type="submit"]');

    if (!pickupDateInput || !returnDateInput) return;

    // Set minimum pickup date to today
    const today = new Date().toISOString().split('T')[0];
    pickupDateInput.setAttribute('min', today);

    // Update return date min value when pickup date changes
    pickupDateInput.addEventListener('change', () => {
      returnDateInput.setAttribute('min', pickupDateInput.value);
      validateDates(pickupDateInput, returnDateInput);
    });

    returnDateInput.addEventListener('change', () => {
      validateDates(pickupDateInput, returnDateInput);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const isValid = validateDates(pickupDateInput, returnDateInput);
      
      if (isValid) {
        // Simulate a successful search
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="ph ph-spinner-gap"></i> Searching...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
          submitBtn.innerHTML = '<i class="ph ph-check"></i> Vehicles Available';
          submitBtn.style.backgroundColor = 'var(--success)';
          
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            submitBtn.style.backgroundColor = '';
            // In a real app, we'd redirect to fleet.html with query params here
            window.location.href = 'fleet.html';
          }, 1500);
        }, 1000);
      }
    });
  });
}

function validateDates(pickupInput, returnInput) {
  let isValid = true;
  
  // Reset errors
  pickupInput.classList.remove('is-invalid');
  returnInput.classList.remove('is-invalid');

  if (!pickupInput.value) {
    pickupInput.classList.add('is-invalid');
    isValid = false;
  }

  if (!returnInput.value) {
    returnInput.classList.add('is-invalid');
    isValid = false;
  }

  if (pickupInput.value && returnInput.value) {
    const pickup = new Date(pickupInput.value);
    const ret = new Date(returnInput.value);
    
    if (ret <= pickup) {
      returnInput.classList.add('is-invalid');
      const errorMsg = returnInput.parentElement.querySelector('.form-error');
      if (errorMsg) errorMsg.textContent = 'Return date must be after pickup date.';
      isValid = false;
    }
  }

  return isValid;
}
