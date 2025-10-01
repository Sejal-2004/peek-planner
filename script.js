document.addEventListener('DOMContentLoaded', () => {
  const getStartedBtn = document.getElementById('getStartedBtn');
  const modal = document.getElementById('authModal');
  const modalContent = document.getElementById('modalContent');
  const closeBtn = document.getElementById('closeBtn');
  const switchBtnContainer = document.getElementById('switchText');
  const formTitle = document.getElementById('formTitle');
  const nameGroup = document.getElementById('nameGroup');
  const authForm = document.getElementById('authForm');
  const toast = document.getElementById('toast');
  const togglePwd = document.getElementById('togglePwd');

  let mode = 'login'; // login or signup

  // Password strength meter elements
  const passwordInput = document.getElementById('password');
  const strengthBar = document.querySelector('.strength-fill');
  const strengthText = document.getElementById('strengthText');

  function showToast(message, type = 'success', duration = 3000) {
    toast.textContent = message;
    toast.className = type;
    toast.style.display = 'block';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.style.display = 'none';
    }, duration);
  }

  function openModal(initialMode = 'login') {
    mode = initialMode;
    updateFormUI();
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => document.getElementById('email').focus(), 150);
  }

  function closeModal() {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem('tm_users') || '{}');
    } catch {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem('tm_users', JSON.stringify(users));
  }

  function updateFormUI() {
    if (mode === 'login') {
      formTitle.textContent = 'Login';
      nameGroup.style.display = 'none';
      switchBtnContainer.innerHTML = `Don't have an account? <button id="switchBtn" class="link-btn">Sign up</button>`;
      document.getElementById('submitBtn').textContent = 'Login';
    } else {
      formTitle.textContent = 'Create Account';
      nameGroup.style.display = 'block';
      switchBtnContainer.innerHTML = `Already have an account? <button id="switchBtn" class="link-btn">Login</button>`;
      document.getElementById('submitBtn').textContent = 'Create Account';
    }
    const switchBtn = document.getElementById('switchBtn');
    switchBtn.addEventListener('click', () => {
      mode = mode === 'login' ? 'signup' : 'login';
      updateFormUI();
    });
    // Reset strength meter on mode change
    updateStrengthMeter('');
  }

  // Password strength evaluation & update
  function evaluatePasswordStrength(password) {
    let strength = 0;
    const rules = [
      /[a-z]/,   // lowercase
      /[A-Z]/,   // uppercase
      /[0-9]/,   // digits
      /[\W_]/,   // special chars
    ];
    rules.forEach(rule => {
      if (rule.test(password)) strength++;
    });
    if (password.length >= 8) strength++;
    return strength;
  }

  function updateStrengthMeter(password) {
    const strength = evaluatePasswordStrength(password);
    const percentage = (strength / 5) * 100;
    if(strengthBar) {
      strengthBar.style.width = percentage + '%';
      let color = 'red';
      let text = 'Very Weak';

      switch (strength) {
        case 0:
        case 1:
          color = '#e74c3c';
          text = 'Very Weak';
          break;
        case 2:
          color = '#e67e22';
          text = 'Weak';
          break;
        case 3:
          color = '#f1c40f';
          text = 'Moderate';
          break;
        case 4:
          color = '#2ecc71';
          text = 'Strong';
          break;
        case 5:
          color = '#27ae60';
          text = 'Very Strong';
          break;
      }
      strengthBar.style.backgroundColor = color;
      if(strengthText) {
        strengthText.textContent = password ? text : '';
        strengthText.style.color = color;
      }
    }
  }

  // Event listeners
  getStartedBtn.addEventListener('click', () => openModal('login'));
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  togglePwd.addEventListener('click', () => {
    const pwd = document.getElementById('password');
    if (pwd.type === 'password') {
      pwd.type = 'text';
      togglePwd.textContent = 'Hide';
    } else {
      pwd.type = 'password';
      togglePwd.textContent = 'Show';
    }
  });

  passwordInput.addEventListener('input', (e) => {
    updateStrengthMeter(e.target.value);
  });

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    if (!email || !password || (mode === 'signup' && !name)) {
      showToast('Please fill all required fields', 'error');
      return;
    }
    if (!validEmail(email)) {
      showToast('Please enter a valid email', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password should be at least 6 characters', 'error');
      return;
    }

    const users = loadUsers();

    if (mode === 'signup') {
      if (users[email]) {
        showToast('An account with this email already exists', 'error');
        return;
      }
      users[email] = { name, email, password };
      saveUsers(users);
      showToast('Registered successfully! 🎉', 'success');
      setTimeout(closeModal, 900);
    } else {
      const user = users[email];
      if (!user || user.password !== password) {
        showToast('Invalid email or password', 'error');
        return;
      }
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
      setTimeout(() => {
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'dashboard.html';
      }, 800);
    }

    authForm.reset();
    togglePwd.textContent = 'Show';
    document.getElementById('password').type = 'password';
    updateStrengthMeter(''); // Reset strength meter on submit
  });

  modalContent.addEventListener('mousemove', (ev) => {
    const rect = modalContent.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) - 0.5;
    const y = ((ev.clientY - rect.top) / rect.height) - 0.5;
    const moveX = x * 8;
    const moveY = y * 8;
    modalContent.style.backgroundPosition = `${50 + moveX}% ${50 + moveY}%`;
  });

  modalContent.addEventListener('mouseleave', () => {
    modalContent.style.backgroundPosition = '50% 50%';
  });

  updateFormUI();
});
