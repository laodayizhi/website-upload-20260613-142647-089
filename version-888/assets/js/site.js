(() => {
    const menuButton = document.querySelector('[data-menu-toggle]');
    const mobilePanel = document.querySelector('[data-mobile-panel]');

    if (menuButton && mobilePanel) {
        menuButton.addEventListener('click', () => {
            mobilePanel.classList.toggle('is-open');
        });
    }

    const heroSlides = Array.from(document.querySelectorAll('[data-hero-slide]'));
    const heroDots = Array.from(document.querySelectorAll('[data-hero-dot]'));
    let heroIndex = 0;
    let heroTimer = null;

    function showHero(index) {
        if (!heroSlides.length) {
            return;
        }
        heroIndex = (index + heroSlides.length) % heroSlides.length;
        heroSlides.forEach((slide, slideIndex) => {
            slide.classList.toggle('is-active', slideIndex === heroIndex);
        });
        heroDots.forEach((dot, dotIndex) => {
            dot.classList.toggle('is-active', dotIndex === heroIndex);
        });
    }

    function startHeroAutoPlay() {
        if (heroSlides.length <= 1) {
            return;
        }
        heroTimer = window.setInterval(() => {
            showHero(heroIndex + 1);
        }, 5600);
    }

    heroDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const index = Number(dot.dataset.heroDot || 0);
            showHero(index);
            if (heroTimer) {
                window.clearInterval(heroTimer);
            }
            startHeroAutoPlay();
        });
    });

    showHero(0);
    startHeroAutoPlay();

    const liveFilterInputs = Array.from(document.querySelectorAll('[data-live-filter]'));
    const categoryFilter = document.querySelector('[data-category-filter]');
    const cardContainer = document.querySelector('[data-card-container]');
    const resultCount = document.querySelector('[data-result-count]');
    const searchPageInput = document.querySelector('[data-search-page-input]');

    function getCards() {
        if (!cardContainer) {
            return [];
        }
        return Array.from(cardContainer.children).filter((item) => {
            return item.matches('.movie-card, .ranking-row');
        });
    }

    function normalize(text) {
        return String(text || '').trim().toLowerCase();
    }

    function applyFilters() {
        const cards = getCards();
        if (!cards.length) {
            return;
        }
        const activeInput = liveFilterInputs.find((input) => document.activeElement === input) || liveFilterInputs[0];
        const keyword = normalize(activeInput ? activeInput.value : '');
        const category = categoryFilter ? categoryFilter.value : '';
        let visibleCount = 0;

        cards.forEach((card) => {
            const text = normalize(card.dataset.search || card.dataset.title || card.textContent);
            const cardCategory = card.dataset.category || '';
            const keywordMatch = !keyword || text.includes(keyword);
            const categoryMatch = !category || cardCategory === category;
            const visible = keywordMatch && categoryMatch;
            card.classList.toggle('hidden-by-filter', !visible);
            if (visible) {
                visibleCount += 1;
            }
        });

        if (resultCount) {
            resultCount.textContent = `共 ${visibleCount} 部影片`;
        }
    }

    liveFilterInputs.forEach((input) => {
        input.addEventListener('input', () => {
            liveFilterInputs.forEach((other) => {
                if (other !== input) {
                    other.value = input.value;
                }
            });
            applyFilters();
        });
    });

    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }

    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    if (query) {
        liveFilterInputs.forEach((input) => {
            input.value = query;
        });
        if (searchPageInput) {
            searchPageInput.value = query;
        }
        applyFilters();
    }
})();
