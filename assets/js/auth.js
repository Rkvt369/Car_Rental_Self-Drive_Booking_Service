/*
  DriveGo - Auth pages
  Password reveal toggles for the login and register forms.
*/
(function () {
  const toggles = document.querySelectorAll('.password-toggle');

  toggles.forEach(function (toggle) {
    toggle.addEventListener('click', function () {
      const input = document.getElementById(toggle.dataset.target);
      if (!input) return;

      const revealed = input.type === 'text';
      input.type = revealed ? 'password' : 'text';

      const icon = toggle.querySelector('i');
      if (icon) {
        icon.className = revealed ? 'ph ph-eye' : 'ph ph-eye-slash';
      }
      toggle.setAttribute('aria-label', revealed ? 'Show password' : 'Hide password');

      // Keep the caret where the user left it
      input.focus();
    });
  });
})();
