(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function setupMenu() {
        var button = qs('.menu-toggle');
        if (!button) {
            return;
        }
        button.addEventListener('click', function () {
            document.body.classList.toggle('nav-open');
        });
        qsa('.mobile-panel a').forEach(function (link) {
            link.addEventListener('click', function () {
                document.body.classList.remove('nav-open');
            });
        });
    }

    function setupSearchForms() {
        qsa('.site-search-form').forEach(function (form) {
            form.addEventListener('submit', function (event) {
                var input = qs('input[name="q"]', form);
                if (!input) {
                    return;
                }
                var value = input.value.trim();
                if (!value) {
                    event.preventDefault();
                    input.focus();
                    return;
                }
                event.preventDefault();
                window.location.href = './search.html?q=' + encodeURIComponent(value);
            });
        });
    }

    function setupHero() {
        var slides = qsa('.hero-slide');
        var dots = qsa('[data-hero-dot]');
        if (slides.length < 2) {
            return;
        }
        var index = 0;
        var timer;

        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        function start() {
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                window.clearInterval(timer);
                show(i);
                start();
            });
        });

        start();
    }

    function setupCardFilter() {
        var input = qs('[data-card-filter]');
        var cards = qsa('.filter-target .movie-card');
        if (!input || !cards.length) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q') || '';
        if (query) {
            input.value = query;
        }

        function apply() {
            var value = input.value.trim().toLowerCase();
            cards.forEach(function (card) {
                var words = (card.getAttribute('data-words') || card.textContent || '').toLowerCase();
                card.classList.toggle('is-filtered-out', value && words.indexOf(value) === -1);
            });
        }

        input.addEventListener('input', apply);
        apply();
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupMenu();
        setupSearchForms();
        setupHero();
        setupCardFilter();
    });
})();
