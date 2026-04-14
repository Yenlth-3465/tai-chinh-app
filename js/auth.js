// ============================================
// AUTH.JS - Authentication Module
// ============================================

const AUTH = (() => {
  const USERS_KEY = 'finance_users';
  const SESSION_KEY = 'finance_session';

  // Default accounts
  const defaultUsers = [
    {
      id: 'u1',
      username: 'admin',
      password: '123456',
      fullName: 'Quản trị viên',
      role: 'admin',
      avatar: '👑',
      createdAt: new Date().toISOString()
    },
    {
      id: 'u2',
      username: 'user',
      password: '123456',
      fullName: 'Thành viên gia đình',
      role: 'member',
      avatar: '👤',
      createdAt: new Date().toISOString()
    }
  ];

  function init() {
    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }
  }

  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || defaultUsers;
  }

  function login(username, password) {
    const users = getUsers();
    const user = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (!user) return { success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng!' };

    const session = {
      userId: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true, user: session };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.reload();
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch { return null; }
  }

  function isLoggedIn() {
    return !!getSession();
  }

  function requireAuth() {
    if (!isLoggedIn()) {
      showLoginPage();
      return false;
    }
    return true;
  }

  return { init, login, logout, getSession, isLoggedIn, requireAuth };
})();
