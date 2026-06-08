function isAdmin() {
  return !!localStorage.getItem('adminToken');
}

async function login() {

  const email = $('#adminEmail').value.trim();
  const password = $('#adminPassword').value;

  try {

    const response = await fetch(
      'http://localhost:5000/api/admin/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || 'Login failed');
      return;
    }

    localStorage.setItem(
      'adminToken',
      data.token
    );

    alert('Login successful');

    updateAdminSidebar();

    $('#adminPanel').style.display = 'none';

  } catch (err) {

    console.error(err);

    alert('Unable to connect to server');
  }
}

function updateAdminSidebar() {

  const btn = $('#adminBtn');

  if (!btn) return;

  if (isAdmin()) {

    btn.textContent = 'Logout Admin';

    btn.onclick = (e) => {

      e.preventDefault();

      localStorage.removeItem(
        'adminToken'
      );

      location.reload();
    };

  } else {

    btn.textContent = 'Admin';

    btn.onclick = (e) => {

      e.preventDefault();

      $('#adminPanel').style.display = 'grid';
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {

  const loginBtn = $('#adminLoginBtn');
  const closeBtn = $('#adminCloseBtn');

  if (loginBtn) {
    loginBtn.onclick = login;
  }

  if (closeBtn) {
    closeBtn.onclick = () => {
      $('#adminPanel').style.display = 'none';
    };
  }

  updateAdminSidebar();
});

console.log('Admin Button:', $('#adminBtn'));
console.log('Admin Panel:', $('#adminPanel'));
console.log('Login Button:', $('#adminLoginBtn'));
console.log('Close Button:', $('#adminCloseBtn'));