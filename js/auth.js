/* Classroom authentication simulation using localStorage + sessionStorage. */
(function (global) {
  'use strict';

  const db = global.CineStorage;
  if (!db) throw new Error('Load storage.js before auth.js');
  const SESSION_KEY = 'cinescope_session';
  const normalize = value => String(value ?? '').trim().toLowerCase();

  function currentUser() {
    let session;
    try {
      session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch (_) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    if (!session || !Number.isSafeInteger(Number(session.userId))) return null;
    const user = db.getById('users', Number(session.userId));
    if (!user || !['user', 'admin'].includes(user.role)) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return user;
  }

  function homeFor(role) {
    return role === 'admin' ? 'admin-dashboard.html' : 'movies.html';
  }

  function register({ username, email, password, confirmPassword, role }) {
    username = String(username ?? '').trim();
    email = String(email ?? '').trim();
    password = String(password ?? '');
    confirmPassword = String(confirmPassword ?? '');

    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
      throw new Error('Username must be 3–20 characters: letters, numbers or underscores.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid email address.');
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/.test(password)) {
      throw new Error('Password must have 8+ characters with uppercase, lowercase and a number.');
    }
    if (password !== confirmPassword) throw new Error('Passwords do not match.');
    if (!['user', 'admin'].includes(role)) throw new Error('Choose a valid account type.');

    if (db.find('users', user => normalize(user.username) === normalize(username)).length) {
      throw new Error('Username is already taken.');
    }
    if (db.find('users', user => normalize(user.email) === normalize(email)).length) {
      throw new Error('Email is already registered.');
    }

    return db.insert('users', { username, email, password, role });
  }

  function login(username, password) {
    const user = db.find('users', record =>
      normalize(record.username) === normalize(username) && record.password === String(password ?? '')
    )[0];
    if (!user) throw new Error('Invalid username or password');
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }));
    return user;
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    location.replace('login.html');
  }

  function guard(requiredRole) {
    const user = currentUser();
    if (!user) {
      location.replace('login.html');
      return null;
    }
    if (requiredRole && requiredRole !== 'authenticated' && user.role !== requiredRole) {
      location.replace(homeFor(user.role));
      return null;
    }
    return user;
  }

  function message(targetId, text, isError = true) {
    const element = document.getElementById(targetId);
    if (!element) return;
    element.textContent = text;
    element.hidden = !text;
    element.setAttribute('role', isError ? 'alert' : 'status');
  }

  global.CineAuth = Object.freeze({ currentUser, homeFor, register, login, logout, guard, message });
})(window);
