(function () {
  'use strict';
  const db = window.CineStorage;
  const ui = window.CineUI;
  const user = window.CineAuth.currentUser();
  const movies = db.getAll('movies').slice().sort((a, b) => b.id - a.id);
  const featured = movies.slice(0, 3);

  const container = document.getElementById('featured-movies');
  container.replaceChildren(...featured.map(ui.movieCard));
  document.getElementById('home-empty').hidden = featured.length > 0;

  // The hero artwork now reflects actual stored movies rather than fake sample titles.
  const artwork = document.getElementById('featured-artwork');
  artwork.replaceChildren();
  if (featured.length) {
    const stack = document.createElement('div');
    stack.className = 'poster-stack';
    featured.forEach(movie => {
      const poster = document.createElement('div');
      poster.className = 'poster';
      if (movie.poster) {
        const image = document.createElement('img');
        image.src = movie.poster;
        image.alt = movie.title + ' poster';
        poster.append(image);
      } else {
        poster.textContent = movie.title;
      }
      stack.append(poster);
    });
    artwork.append(stack);
  } else {
    const empty = document.createElement('div');
    empty.className = 'hero-art-empty';
    empty.textContent = 'Discover your next favorite movie';
    artwork.append(empty);
  }

  const link = document.getElementById('get-started');
  link.href = user ? window.CineAuth.homeFor(user.role) : 'signup.html';
  link.textContent = user ? 'Go to your dashboard' : 'Join CineScope';

  const destination = user ? window.CineAuth.homeFor(user.role) : 'login.html';
  document.getElementById('explore-movies').href = destination;
  document.getElementById('view-all-movies').href = destination;
})();
