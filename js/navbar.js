/* Builds the one shared navigation bar and enforces page access before revealing content. */
(function (global) {
  'use strict';

  const auth = global.CineAuth;
  const body = document.body;
  const page = body.dataset.page || '';
  const requiredRole = body.dataset.role || '';
  const publicAuthPage = page === 'login' || page === 'signup';
  const user = auth.currentUser();

  // Authenticated visitors must not remain on login/signup pages.
  if (publicAuthPage && user) {
    location.replace(auth.homeFor(user.role));
    return;
  }

  // Protected pages stay hidden by CSS until this check succeeds.
  if (requiredRole && !auth.guard(requiredRole)) return;

  const links = !user
    ? [['index.html', 'Home'], ['login.html', 'Login'], ['signup.html', 'Sign up']]
    : user.role === 'admin'
      ? [['index.html', 'Home'], ['admin-dashboard.html', 'Admin Movies'], ['add-movie.html', 'Add Movie'], ['manage-reviews.html', 'Manage Reviews']]
      : [['index.html', 'Home'], ['movies.html', 'Movies'], ['my-reviews.html', 'My Reviews'], ['submit-review.html', 'Submit Review']];

  const header = document.querySelector('.site-header');
  if (header) {
    const wrapper = document.createElement('div');
    wrapper.className = 'container nav';
    const brand = document.createElement('a');
    brand.className = 'brand';
    brand.href = 'index.html';
    brand.append('Cine');
    const accent = document.createElement('span');
    accent.textContent = 'Scope';
    brand.append(accent);

    const nav = document.createElement('nav');
    nav.className = 'nav-links';
    nav.setAttribute('aria-label', 'Site navigation');

    links.forEach(([href, label]) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      const targetPage = href.replace(/\.html$/, '');
      if (targetPage === page || (page === 'edit-movie' && targetPage === 'admin-dashboard') ||
          (page === 'movie-details' && targetPage === 'movies')) link.classList.add('active');
      nav.append(link);
    });

    if (user) {
      const identity = document.createElement('span');
      identity.className = 'user-label';
      identity.textContent = `${user.username} (${user.role})`;
      const logout = document.createElement('button');
      logout.className = 'btn btn-secondary btn-small';
      logout.type = 'button';
      logout.textContent = 'Logout';
      logout.addEventListener('click', auth.logout);
      nav.append(identity, logout);
    }

    wrapper.append(brand, nav);
    header.replaceChildren(wrapper);
  }

  body.classList.add('ready');
})(window);
