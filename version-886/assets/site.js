(function () {
  var menuButton = document.querySelector('[data-menu-button]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      mobileNav.classList.toggle('open');
    });
  }

  document.querySelectorAll('[data-global-search]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      var input = form.querySelector('input[name="q"]');
      var value = input ? input.value.trim() : '';
      if (!value) {
        event.preventDefault();
        if (input) {
          input.focus();
        }
      }
    });
  });

  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    var showSlide = function (index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === current);
      });
    };

    var start = function () {
      timer = window.setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    };

    var restart = function () {
      if (timer) {
        window.clearInterval(timer);
      }
      start();
    };

    if (prev) {
      prev.addEventListener('click', function () {
        showSlide(current - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        showSlide(current + 1);
        restart();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
        restart();
      });
    });

    start();
  }

  var movieList = document.querySelector('[data-movie-list]');
  var searchInput = document.querySelector('[data-card-search]');
  var yearFilter = document.querySelector('[data-year-filter]');
  var typeFilter = document.querySelector('[data-type-filter]');
  var regionFilter = document.querySelector('[data-region-filter]');
  var sortFilter = document.querySelector('[data-sort-filter]');

  if (movieList) {
    var cards = Array.prototype.slice.call(movieList.querySelectorAll('.movie-card'));

    var matchesYear = function (card, value) {
      var year = Number(card.getAttribute('data-year')) || 0;
      if (value === 'all') {
        return true;
      }
      if (value === '2025') {
        return year >= 2025;
      }
      if (value === '2020') {
        return year >= 2020 && year <= 2029;
      }
      if (value === '2010') {
        return year >= 2010 && year <= 2019;
      }
      if (value === 'classic') {
        return year > 0 && year < 2010;
      }
      return true;
    };

    var applyFilters = function () {
      var keyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var yearValue = yearFilter ? yearFilter.value : 'all';
      var typeValue = typeFilter ? typeFilter.value : 'all';
      var regionValue = regionFilter ? regionFilter.value : 'all';

      cards.forEach(function (card) {
        var haystack = [
          card.getAttribute('data-title') || '',
          card.getAttribute('data-region') || '',
          card.getAttribute('data-type') || '',
          card.getAttribute('data-genre') || '',
          card.getAttribute('data-tags') || ''
        ].join(' ').toLowerCase();
        var typeText = (card.getAttribute('data-type') || '') + ' ' + (card.getAttribute('data-genre') || '');
        var regionText = card.getAttribute('data-region') || '';
        var ok = true;

        if (keyword && haystack.indexOf(keyword) === -1) {
          ok = false;
        }
        if (!matchesYear(card, yearValue)) {
          ok = false;
        }
        if (typeValue !== 'all' && typeText.indexOf(typeValue) === -1) {
          ok = false;
        }
        if (regionValue !== 'all' && regionText.indexOf(regionValue) === -1) {
          ok = false;
        }

        card.classList.toggle('hidden-card', !ok);
      });
    };

    var sortCards = function () {
      var sortValue = sortFilter ? sortFilter.value : 'hot';
      var sorted = cards.slice().sort(function (a, b) {
        if (sortValue === 'newest') {
          return (Number(b.getAttribute('data-year')) || 0) - (Number(a.getAttribute('data-year')) || 0);
        }
        if (sortValue === 'title') {
          return (a.getAttribute('data-title') || '').localeCompare(b.getAttribute('data-title') || '', 'zh-Hans-CN');
        }
        return (Number(b.getAttribute('data-views')) || 0) - (Number(a.getAttribute('data-views')) || 0);
      });
      sorted.forEach(function (card) {
        movieList.appendChild(card);
      });
      cards = sorted;
      applyFilters();
    };

    [searchInput, yearFilter, typeFilter, regionFilter].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyFilters);
        control.addEventListener('change', applyFilters);
      }
    });

    if (sortFilter) {
      sortFilter.addEventListener('change', sortCards);
    }

    var params = new URLSearchParams(window.location.search);
    var query = params.get('q');
    if (query && searchInput) {
      searchInput.value = query;
    }
    sortCards();
  }

  var player = document.querySelector('.video-player[data-stream]');
  if (player) {
    var video = player.querySelector('video');
    var overlay = player.querySelector('.player-overlay');
    var stream = player.getAttribute('data-stream');
    var hlsInstance = null;
    var isReady = false;

    var attachStream = function () {
      if (!video || !stream || isReady) {
        return;
      }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = stream;
        isReady = true;
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(stream);
        hlsInstance.attachMedia(video);
        isReady = true;
        return;
      }
      video.src = stream;
      isReady = true;
    };

    var playVideo = function () {
      attachStream();
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
      video.setAttribute('controls', 'controls');
      var playPromise = video.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function () {});
      }
    };

    if (overlay) {
      overlay.addEventListener('click', playVideo);
    }

    if (video) {
      video.addEventListener('click', function () {
        if (!isReady || video.paused) {
          playVideo();
        }
      });
    }

    window.addEventListener('beforeunload', function () {
      if (hlsInstance && hlsInstance.destroy) {
        hlsInstance.destroy();
      }
    });
  }
})();
