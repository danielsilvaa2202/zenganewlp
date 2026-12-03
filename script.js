document.addEventListener('DOMContentLoaded', function() {
    const header = document.querySelector('.header');

    window.addEventListener('scroll', () => {
        if (header) {
            header.classList.toggle(
                'header-scrolled',
                window.scrollY > 50
            );
        }
    });


    // =========================================================
    // MENU MOBILE
    // =========================================================

    const mobileMenuToggle =
        document.getElementById('mobileMenuToggle');

    const mobileNavMenu =
        document.getElementById('mobileNavMenu');


    const setMobileMenuState = (isOpen) => {

        if (!mobileMenuToggle || !mobileNavMenu) {
            return;
        }

        mobileMenuToggle.classList.toggle(
            'active',
            isOpen
        );

        mobileNavMenu.classList.toggle(
            'active',
            isOpen
        );

        document.body.classList.toggle(
            'mobile-menu-open',
            isOpen
        );

        mobileMenuToggle.setAttribute(
            'aria-expanded',
            String(isOpen)
        );

        mobileMenuToggle.setAttribute(
            'aria-label',
            isOpen
                ? 'Fechar menu de navegação'
                : 'Abrir menu de navegação'
        );

        mobileNavMenu.setAttribute(
            'aria-hidden',
            String(!isOpen)
        );
    };


    if (mobileMenuToggle && mobileNavMenu) {

        mobileMenuToggle.addEventListener(
            'click',
            (event) => {

                event.stopPropagation();

                setMobileMenuState(
                    !mobileNavMenu.classList.contains(
                        'active'
                    )
                );
            }
        );


        mobileNavMenu
            .querySelectorAll('a')
            .forEach(link => {

                link.addEventListener(
                    'click',
                    () => setMobileMenuState(false)
                );

            });


        document.addEventListener(
            'click',
            (event) => {

                if (
                    !mobileNavMenu.classList.contains(
                        'active'
                    )
                ) {
                    return;
                }

                const clickedInsideMenu =
                    mobileNavMenu.contains(
                        event.target
                    );

                const clickedToggle =
                    mobileMenuToggle.contains(
                        event.target
                    );


                if (
                    !clickedInsideMenu &&
                    !clickedToggle
                ) {
                    setMobileMenuState(false);
                }
            }
        );


        window.addEventListener(
            'resize',
            () => {

                if (window.innerWidth > 768) {
                    setMobileMenuState(false);
                }

            }
        );
    }


    // =========================================================
    // ANIMAÇÕES AO ROLAR
    // =========================================================

    const observer =
        new IntersectionObserver(
            (entries) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            'visible'
                        );


                        // MAPA
                        if (
                            entry.target.id ===
                            'map-container'
                        ) {
                            initBrazilMap();
                        }


                        // CONTADORES
                        if (
                            entry.target
                                .classList
                                .contains(
                                    'map-stats-column'
                                )
                        ) {

                            const counters =
                                entry.target
                                    .querySelectorAll(
                                        '.counter'
                                    );


                            counters.forEach(
                                counter => {

                                    const target =
                                        +counter
                                            .getAttribute(
                                                'data-target'
                                            );

                                    const duration =
                                        2000;

                                    const increment =
                                        target /
                                        (duration / 16);

                                    let current = 0;


                                    const updateCounter =
                                        () => {

                                            current +=
                                                increment;

                                            if (
                                                current <
                                                target
                                            ) {

                                                counter
                                                    .innerText =
                                                    Math
                                                        .ceil(
                                                            current
                                                        )
                                                        .toLocaleString(
                                                            'pt-BR'
                                                        );

                                                requestAnimationFrame(
                                                    updateCounter
                                                );

                                            } else {

                                                counter
                                                    .innerText =
                                                    target
                                                        .toLocaleString(
                                                            'pt-BR'
                                                        );
                                            }
                                        };


                                    setTimeout(
                                        updateCounter,
                                        600
                                    );

                                }
                            );
                        }


                        observer.unobserve(
                            entry.target
                        );
                    }

                });

            },
            {
                threshold: 0.1
            }
        );


    document
        .querySelectorAll(
            '.animate-on-scroll'
        )
        .forEach(el => {

            if (el) {
                observer.observe(el);
            }

        });


    // =========================================================
    // CARROSSEL: SOLUÇÕES
    // =========================================================

    const solutionsCarousel =
        document.querySelector(
            '.solutions-carousel'
        );


    if (solutionsCarousel) {

        const track =
            solutionsCarousel;

        const cards =
            Array.from(
                track.children
            );

        const nextButton =
            document.querySelector(
                '#solutions .carousel-arrow.next'
            );

        const prevButton =
            document.querySelector(
                '#solutions .carousel-arrow.prev'
            );

        const dotsNav =
            document.querySelector(
                '#solutions .carousel-dots'
            );


        let currentIndex = 0;

        let slideInterval;

        let cardWidth =
            cards.length > 0
                ? cards[0].offsetWidth
                : 0;


        cards.forEach(
            (_, i) => {

                const dot =
                    document.createElement(
                        'button'
                    );

                dot.classList.add(
                    'dot'
                );

                dot.setAttribute(
                    'aria-label',
                    `Ir para slide ${i + 1}`
                );


                dot.addEventListener(
                    'click',
                    () => {

                        goToSlide(i);

                        resetInterval();

                    }
                );


                if (dotsNav) {
                    dotsNav.appendChild(
                        dot
                    );
                }

            }
        );


        const dots =
            dotsNav
                ? Array.from(
                    dotsNav.children
                )
                : [];


        const updateCarousel =
            () => {

                if (
                    cards.length === 0
                ) {
                    return;
                }


                cardWidth =
                    cards[0]
                        .offsetWidth;


                const offset =
                    -currentIndex *
                        cardWidth +
                    (
                        track.parentElement
                            .offsetWidth -
                        cardWidth
                    ) /
                        2;


                track.style.transform =
                    `translateX(${offset}px)`;


                cards.forEach(
                    (card, index) => {

                        card.classList.toggle(
                            'is-active',
                            index ===
                                currentIndex
                        );

                    }
                );


                dots.forEach(
                    (dot, index) => {

                        dot.classList.toggle(
                            'active',
                            index ===
                                currentIndex
                        );

                    }
                );
            };


        const goToSlide =
            (index) => {

                currentIndex =
                    index;

                updateCarousel();
            };


        const nextSlide =
            () => {

                currentIndex =
                    (
                        currentIndex +
                        1
                    ) %
                    cards.length;

                updateCarousel();
            };


        const prevSlide =
            () => {

                currentIndex =
                    (
                        currentIndex -
                        1 +
                        cards.length
                    ) %
                    cards.length;

                updateCarousel();
            };


        if (nextButton) {

            nextButton
                .addEventListener(
                    'click',
                    () => {

                        nextSlide();

                        resetInterval();

                    }
                );
        }


        if (prevButton) {

            prevButton
                .addEventListener(
                    'click',
                    () => {

                        prevSlide();

                        resetInterval();

                    }
                );
        }


        const startInterval =
            () => {

                clearInterval(
                    slideInterval
                );

                slideInterval =
                    setInterval(
                        nextSlide,
                        5000
                    );
            };


        const resetInterval =
            () => {

                clearInterval(
                    slideInterval
                );

                startInterval();
            };


        const handleResize =
            () => {

                updateCarousel();

            };


        window.addEventListener(
            'resize',
            handleResize
        );


        updateCarousel();

        startInterval();
    }


    // =========================================================
    // CARROSSEL: DEPOIMENTOS
    // =========================================================

    const testimonialWrapper =
        document.querySelector(
            '.testimonial-wrapper'
        );


    if (testimonialWrapper) {

        const track =
            testimonialWrapper
                .querySelector(
                    '.testimonial-track'
                );

        const slides =
            track
                ? Array.from(
                    track.children
                )
                : [];

        const nextButton =
            testimonialWrapper
                .querySelector(
                    '.slider-arrow.next'
                );

        const prevButton =
            testimonialWrapper
                .querySelector(
                    '.slider-arrow.prev'
                );

        const dotsNav =
            testimonialWrapper
                .querySelector(
                    '.testimonial-dots'
                );


        let currentIndex = 0;

        let autoPlayInterval;
        let isVisible = false;
        let isHovered = false;
        const viewport = testimonialWrapper.querySelector('.testimonial-slider-container') || testimonialWrapper;


        slides.forEach(
            (_, i) => {

                const dot =
                    document.createElement(
                        'button'
                    );

                dot.classList.add(
                    'dot'
                );

                dot.setAttribute(
                    'aria-label',
                    `Ir para depoimento ${i + 1}`
                );


                dot.addEventListener(
                    'click',
                    () => {

                        goToTestimonialSlide(
                            i
                        );

                        resetAutoPlay();

                    }
                );


                if (dotsNav) {
                    dotsNav.appendChild(
                        dot
                    );
                }

            }
        );


        const dots =
            dotsNav
                ? Array.from(
                    dotsNav.children
                )
                : [];


        const setSlidePosition =
            () => {

                if (!track) {
                    return;
                }

                track.style.transform =
                    `translateX(-${currentIndex * 100}%)`;
            };


        const updateDots =
            () => {

                dots.forEach(
                    dot =>
                        dot.classList.remove(
                            'active'
                        )
                );


                if (dots[currentIndex]) {

                    dots[currentIndex]
                        .classList.add(
                            'active'
                        );
                }
            };


        const goToTestimonialSlide =
            (index) => {

                currentIndex =
                    index;

                setSlidePosition();

                updateDots();
            };


        if (
            nextButton &&
            slides.length
        ) {

            nextButton
                .addEventListener(
                    'click',
                    () => {

                        const nextIndex =
                            (
                                currentIndex +
                                1
                            ) %
                            slides.length;


                        goToTestimonialSlide(
                            nextIndex
                        );

                        resetAutoPlay();

                    }
                );
        }


        if (
            prevButton &&
            slides.length
        ) {

            prevButton
                .addEventListener(
                    'click',
                    () => {

                        const prevIndex =
                            (
                                currentIndex -
                                1 +
                                slides.length
                            ) %
                            slides.length;


                        goToTestimonialSlide(
                            prevIndex
                        );

                        resetAutoPlay();

                    }
                );
        }


        const startAutoPlay =
            () => {

                clearInterval(
                    autoPlayInterval
                );


                if (
                    slides.length < 2 || !isVisible || isHovered || document.hidden
                ) {
                    return;
                }


                autoPlayInterval =
                    setInterval(
                        () => {

                            const nextIndex =
                                (
                                    currentIndex +
                                    1
                                ) %
                                slides.length;


                            goToTestimonialSlide(
                                nextIndex
                            );

                        },
                        7000
                    );
            };


        const resetAutoPlay =
            () => {

                clearInterval(
                    autoPlayInterval
                );

                startAutoPlay();
            };


        testimonialWrapper
            .addEventListener(
                'mouseenter',
                () => {

                    isHovered = true;
                    clearInterval(
                        autoPlayInterval
                    );

                }
            );


        testimonialWrapper
            .addEventListener(
                'mouseleave',
                () => {

                    isHovered = false;
                    startAutoPlay();

                }
            );

        // Só inicia a rotação quando o carrossel realmente entra na tela.
        // Ao sair da tela ou ocultar a aba, pausa sem perder o depoimento atual.
        const setVisibility = visible => {
            if (isVisible === visible) return;
            isVisible = visible;
            if (visible) startAutoPlay();
            else clearInterval(autoPlayInterval);
        };
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(entries => {
                const entry = entries[entries.length - 1];
                setVisibility(entry.isIntersecting && entry.intersectionRatio >= 0.35);
            }, { threshold: [0, 0.35] });
            observer.observe(viewport);
        } else {
            const checkVisibility = () => {
                const rect = viewport.getBoundingClientRect();
                const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
                setVisibility(rect.height > 0 && visibleHeight / rect.height >= 0.35);
            };
            window.addEventListener('scroll', checkVisibility, { passive: true });
            window.addEventListener('resize', checkVisibility);
            checkVisibility();
        }
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) clearInterval(autoPlayInterval);
            else startAutoPlay();
        });

        updateDots();
    }


    // =========================================================
    // CARROSSEL: BLOG
    // =========================================================

    const blogWrapper =
        document.querySelector(
            '.blog-carousel-wrapper'
        );


    if (blogWrapper) {

        const track =
            blogWrapper
                .querySelector(
                    '.blog-track'
                );

        const slides =
            track
                ? Array.from(
                    track.children
                )
                : [];

        const nextButton =
            blogWrapper
                .querySelector(
                    '#blog-next'
                );

        const prevButton =
            blogWrapper
                .querySelector(
                    '#blog-prev'
                );

        const dotsNav =
            blogWrapper
                .querySelector(
                    '.blog-carousel-dots'
                );


        let currentIndex = 0;

        let slidesToShow = 3;

        let slidesToScroll = 1;

        let maxIndex =
            slides.length -
            slidesToShow;

        let autoPlayInterval;


        const blogSlideTime =
            10000;


        function updateBlogMetrics() {

            if (
                window.innerWidth <=
                768
            ) {

                slidesToShow = 1;

            } else if (
                window.innerWidth <=
                992
            ) {

                slidesToShow = 2;

            } else {

                slidesToShow = 3;
            }


            slidesToScroll = 1;


            maxIndex =
                Math.max(
                    0,
                    slides.length -
                        slidesToShow
                );


            if (dotsNav) {

                dotsNav.innerHTML =
                    '';


                for (
                    let i = 0;
                    i <= maxIndex;
                    i++
                ) {

                    const dot =
                        document.createElement(
                            'button'
                        );


                    dot.classList.add(
                        'dot'
                    );


                    dot.setAttribute(
                        'aria-label',
                        `Ir para slide ${i + 1}`
                    );


                    dot.addEventListener(
                        'click',
                        () => {

                            goToBlogSlide(
                                i
                            );

                            resetAutoPlayBlog();

                        }
                    );


                    dotsNav.appendChild(
                        dot
                    );
                }
            }


            updateBlogDots();
        }


        function updateBlogDots() {

            if (!dotsNav) {
                return;
            }


            const dots =
                Array.from(
                    dotsNav.children
                );


            dots.forEach(
                dot =>
                    dot.classList.remove(
                        'active'
                    )
            );


            if (
                dots[currentIndex]
            ) {

                dots[currentIndex]
                    .classList.add(
                        'active'
                    );
            }
        }


        function goToBlogSlide(
            index
        ) {

            currentIndex =
                Math.max(
                    0,
                    Math.min(
                        index,
                        maxIndex
                    )
                );


            const slideWidth =
                slides[0]
                    ? slides[0]
                        .offsetWidth
                    : 0;


            if (track) {

                track.style.transform =
                    `translateX(-${currentIndex * slideWidth}px)`;

            }


            updateBlogDots();
        }


        const nextBlogSlide =
            () => {

                let nextIndex =
                    currentIndex +
                    slidesToScroll;


                if (
                    nextIndex >
                    maxIndex
                ) {

                    nextIndex = 0;

                }


                goToBlogSlide(
                    nextIndex
                );
            };


        const prevBlogSlide =
            () => {

                let prevIndex =
                    currentIndex -
                    slidesToScroll;


                if (
                    prevIndex < 0
                ) {

                    prevIndex =
                        maxIndex;

                }


                goToBlogSlide(
                    prevIndex
                );
            };


        if (nextButton) {

            nextButton
                .addEventListener(
                    'click',
                    () => {

                        nextBlogSlide();

                        resetAutoPlayBlog();

                    }
                );
        }


        if (prevButton) {

            prevButton
                .addEventListener(
                    'click',
                    () => {

                        prevBlogSlide();

                        resetAutoPlayBlog();

                    }
                );
        }


        const startAutoPlayBlog =
            () => {

                clearInterval(
                    autoPlayInterval
                );


                autoPlayInterval =
                    setInterval(
                        nextBlogSlide,
                        blogSlideTime
                    );
            };


        const resetAutoPlayBlog =
            () => {

                clearInterval(
                    autoPlayInterval
                );

                startAutoPlayBlog();
            };


        window.addEventListener(
            'resize',
            () => {

                updateBlogMetrics();

                goToBlogSlide(
                    currentIndex
                );

            }
        );


        blogWrapper
            .addEventListener(
                'mouseenter',
                () => {

                    clearInterval(
                        autoPlayInterval
                    );

                }
            );


        blogWrapper
            .addEventListener(
                'mouseleave',
                () => {

                    startAutoPlayBlog();

                }
            );


        updateBlogMetrics();

        goToBlogSlide(0);


        const blogObserver =
            new IntersectionObserver(
                (entries) => {

                    entries.forEach(
                        entry => {

                            if (
                                entry
                                    .isIntersecting
                            ) {

                                startAutoPlayBlog();

                            } else {

                                clearInterval(
                                    autoPlayInterval
                                );
                            }

                        }
                    );

                },
                {
                    threshold: 0.2
                }
            );


        blogObserver.observe(
            blogWrapper
        );
    }


    // =========================================================
    // MODAIS
    // =========================================================

    const openModal =
        (modal) => {

            if (modal) {

                modal.classList.add(
                    'visible'
                );

                document.body
                    .classList.add(
                        'modal-open'
                    );


                try {
                    feather.replace();
                } catch (e) {}

            }
        };


    const closeModal =
        (modal) => {

            if (modal) {

                modal.classList.remove(
                    'visible'
                );


                const hasVisibleModal =
                    document.querySelector(
                        '.modal-overlay.visible'
                    );


                if (
                    !hasVisibleModal
                ) {

                    document.body
                        .classList.remove(
                            'modal-open'
                        );
                }
            }
        };


    const promoModal =
        document.getElementById(
            'promoModalOverlay'
        );


    const planModal =
        document.getElementById(
            'planModalOverlay'
        );


    const reinforcementModal =
        document.getElementById(
            'reinforcementModalOverlay'
        );


    const contactModal =
        document.getElementById(
            'contactModalOverlay'
        );


    if (promoModal) {

        setTimeout(
            () => {
                // Não interromper o vídeo se ele já estiver aberto.
                if (!document.querySelector('.modal-overlay.visible')) {
                    openModal(promoModal);
                }
            },
            2000
        );
    }


    [
        promoModal,
        planModal,
        reinforcementModal,
        contactModal

    ].forEach(
        modal => {

            if (modal) {

                const closeBtn =
                    modal.querySelector(
                        '.modal-close'
                    );


                if (closeBtn) {

                    closeBtn
                        .addEventListener(
                            'click',
                            () => {

                                closeModal(
                                    modal
                                );

                            }
                        );
                }


                modal.addEventListener(
                    'click',
                    (event) => {

                        if (
                            event.target ===
                            modal
                        ) {

                            closeModal(
                                modal
                            );
                        }

                    }
                );
            }

        }
    );


    const planButtons =
        document.querySelectorAll(
            '.plan-button'
        );


    planButtons.forEach(
        button => {

            button.addEventListener(
                'click',
                (event) => {

                    event.preventDefault();


                    const parentCard =
                        event.target
                            .closest(
                                '.pricing-card'
                            );


                    const planTitle =
                        parentCard
                            ?.querySelector(
                                'h3'
                            )
                            ?.innerText
                            .toLowerCase();


                    const planPrice =
                        parentCard
                            ?.querySelector(
                                '.price-value'
                            )
                            ?.innerText
                            .toLowerCase();


                    if (
                        parentCard &&
                        (
                            planTitle ===
                                'plus' ||
                            planPrice ===
                                'consultar'
                        )
                    ) {

                        const contactSection =
                            document
                                .getElementById(
                                    'contact'
                                );


                        if (
                            contactSection
                        ) {

                            contactSection
                                .scrollIntoView(
                                    {
                                        behavior:
                                            'smooth'
                                    }
                                );
                        }

                    } else if (
                        parentCard &&
                        parentCard
                            .classList
                            .contains(
                                'free-plan'
                            )
                    ) {

                        openModal(
                            contactModal
                        );

                    } else {

                        openModal(
                            planModal
                        );
                    }

                }
            );

        }
    );


    const headerCtaButton =
        document.getElementById(
            'header-cta-button'
        );


    if (headerCtaButton) {

        headerCtaButton
            .addEventListener(
                'click',
                (event) => {

                    event.preventDefault();

                    openModal(
                        contactModal
                    );

                }
            );
    }


    document.addEventListener(
        'keydown',
        (event) => {

            if (
                event.key ===
                'Escape'
            ) {

                setMobileMenuState(
                    false
                );


                document
                    .querySelectorAll(
                        '.modal-overlay.visible'
                    )
                    .forEach(
                        modal =>
                            closeModal(
                                modal
                            )
                    );
            }

        }
    );


    let reinforcementModalShown =
        false;

    let scrollTimeout;


    window.addEventListener(
        'scroll',
        () => {

            if (
                !reinforcementModalShown &&
                reinforcementModal
            ) {

                clearTimeout(
                    scrollTimeout
                );


                const isNearBottom =
                    window.innerHeight +
                        window.scrollY >=
                    document.body
                        .offsetHeight -
                        200;


                if (isNearBottom) {

                    scrollTimeout =
                        setTimeout(
                            () => {

                                const stillNearBottom =
                                    window
                                        .innerHeight +
                                        window
                                            .scrollY >=
                                    document
                                        .body
                                        .offsetHeight -
                                        200;


                                if (
                                    stillNearBottom
                                ) {

                                    openModal(
                                        reinforcementModal
                                    );

                                    reinforcementModalShown =
                                        true;
                                }

                            },
                            5000
                        );
                }
            }

        }
    );


    // =========================================================
    // BOTÕES DE CÓPIA
    // =========================================================

    const copyButtons =
        document.querySelectorAll(
            '.copy-button'
        );


    copyButtons.forEach(
        button => {

            button.addEventListener(
                'click',
                () => {

                    const targetId =
                        button.dataset
                            .copyTarget;


                    const targetElement =
                        document
                            .getElementById(
                                targetId
                            );


                    if (
                        targetElement
                    ) {

                        navigator
                            .clipboard
                            .writeText(
                                targetElement
                                    .innerText
                                    .trim()
                            )
                            .then(
                                () => {

                                    const originalIcon =
                                        button
                                            .innerHTML;


                                    button.innerHTML =
                                        '<i data-feather="check"></i>';


                                    button
                                        .classList
                                        .add(
                                            'copied'
                                        );


                                    try {
                                        feather.replace();
                                    } catch (e) {}


                                    setTimeout(
                                        () => {

                                            button.innerHTML =
                                                originalIcon;


                                            button
                                                .classList
                                                .remove(
                                                    'copied'
                                                );


                                            try {
                                                feather.replace();
                                            } catch (e) {}

                                        },
                                        2000
                                    );

                                }
                            )
                            .catch(
                                () => {}
                            );
                    }

                }
            );

        }
    );


    // =========================================================
    // MAPA ESTÁTICO
    //
    // Visual semelhante ao antigo CARTO Light.
    //
    // NÃO USA:
    // - API key
    // - tiles CARTO
    // - zoom pelo usuário
    // - arrastar mapa
    //
    // AJUSTE:
    // zoom = 4
    // para recuperar o enquadramento visual do mapa antigo.
    // =========================================================

    let mapInstance = null;


    function initBrazilMap() {

        if (
            mapInstance ||
            typeof L ===
                'undefined' ||
            !document.getElementById(
                'map-container'
            )
        ) {
            return;
        }


        const mapContainer =
            document.getElementById(
                'map-container'
            );


        try {

            // Oceano
            mapContainer.style.background =
                '#d7dde0';


            mapContainer
                .classList
                .add(
                    'static-brazil-map'
                );


            // CSS específico do mapa
            const staticMapStyle =
                document.createElement(
                    'style'
                );


            staticMapStyle.textContent = `

                #map-container.static-brazil-map {
                    background: #d7dde0 !important;
                    cursor: default !important;
                }

                #map-container.static-brazil-map
                .leaflet-container,

                #map-container.static-brazil-map
                .leaflet-pane,

                #map-container.static-brazil-map
                .leaflet-map-pane,

                #map-container.static-brazil-map
                .leaflet-overlay-pane,

                #map-container.static-brazil-map
                .leaflet-marker-pane,

                #map-container.static-brazil-map
                .leaflet-shadow-pane {
                    pointer-events: none !important;
                }

                #map-container.static-brazil-map
                .leaflet-control-container {
                    display: none !important;
                }

                #map-container.static-brazil-map
                .leaflet-zoom-animated {
                    will-change: auto !important;
                }

            `;


            document.head.appendChild(
                staticMapStyle
            );


            // =================================================
            // MAPA
            //
            // IMPORTANTE:
            //
            // O mapa anterior tinha zoom 4.49,
            // mas sem zoomSnap decimal.
            //
            // Portanto o enquadramento visual
            // era equivalente ao nível 4.
            //
            // Agora usamos explicitamente 4.
            // =================================================

            mapInstance =
                L.map(
                    'map-container',
                    {

                        center: [
                            -15.5,
                            -50.0
                        ],

                        zoom: 4,

                        zoomControl:
                            false,

                        dragging:
                            false,

                        touchZoom:
                            false,

                        doubleClickZoom:
                            false,

                        scrollWheelZoom:
                            false,

                        boxZoom:
                            false,

                        keyboard:
                            false,

                        tap:
                            false,

                        attributionControl:
                            false,

                        preferCanvas:
                            false
                    }
                );


            // =================================================
            // CAMADAS
            // =================================================

            mapInstance.createPane(
                'countriesPane'
            );


            mapInstance
                .getPane(
                    'countriesPane'
                )
                .style
                .zIndex =
                200;


            mapInstance.createPane(
                'statesPane'
            );


            mapInstance
                .getPane(
                    'statesPane'
                )
                .style
                .zIndex =
                260;


            mapInstance.createPane(
                'routesPane'
            );


            mapInstance
                .getPane(
                    'routesPane'
                )
                .style
                .zIndex =
                420;


            mapInstance.createPane(
                'pointsPane'
            );


            mapInstance
                .getPane(
                    'pointsPane'
                )
                .style
                .zIndex =
                520;


            // =================================================
            // SEDE ZENGA
            // =================================================

            const zengaHQ = [
                -25.4411,
                -49.2908
            ];


            // =================================================
            // COORDENADAS
            // =================================================

            const ufCoordinates = {

                SP: {
                    lat: -23.5505,
                    lon: -46.6333,
                    name: 'São Paulo'
                },


                MG: {
                    lat: -19.9167,
                    lon: -43.9345,
                    name: 'Minas Gerais'
                },


                PR: {
                    lat: -25.4284,
                    lon: -49.2733,
                    name: 'Paraná'
                },


                SC: {
                    lat: -27.5954,
                    lon: -48.5480,
                    name: 'Santa Catarina'
                },


                RS: {
                    lat: -30.0346,
                    lon: -51.2177,
                    name: 'Rio Grande do Sul'
                },


                MT: {
                    lat: -15.6014,
                    lon: -56.0977,
                    name: 'Mato Grosso'
                },


                MS: {
                    lat: -20.4428,
                    lon: -54.6464,
                    name: 'Mato Grosso do Sul'
                },


                RO: {
                    lat: -10.83,
                    lon: -63.22,
                    name: 'Rondônia'
                },


                AM: {
                    lat: -3.1190,
                    lon: -60.0217,
                    name: 'Amazonas'
                },


                TO: {
                    lat: -10.1848,
                    lon: -48.3338,
                    name: 'Tocantins'
                },


                PE: {
                    lat: -8.0476,
                    lon: -34.8770,
                    name: 'Pernambuco'
                },


                ES: {
                    lat: -20.3192,
                    lon: -40.3378,
                    name: 'Espírito Santo'
                },


                BA: {
                    lat: -12.9714,
                    lon: -38.5014,
                    name: 'Bahia'
                },


                DF: {
                    lat: -15.7801,
                    lon: -47.9292,
                    name: 'Distrito Federal'
                },


                RJ: {
                    lat: -22.9068,
                    lon: -43.1729,
                    name: 'Rio de Janeiro'
                },


                AL: {
                    lat: -9.5713,
                    lon: -36.7820,
                    name: 'Alagoas'
                },


                CE: {
                    lat: -5.4984,
                    lon: -39.3206,
                    name: 'Ceará'
                }
            };


            const clientUFs = [

                'SP',
                'MG',
                'PR',
                'SC',
                'RS',
                'MT',
                'MS',
                'RO',
                'AM',
                'TO',
                'PE',
                'ES',
                'BA',
                'DF',
                'RJ',
                'AL',
                'CE'

            ];


            // =================================================
            // CURVAS DAS LINHAS
            // =================================================

            function getArc(
                start,
                end
            ) {

                const points = [];


                const startLat =
                    start[0];

                const startLng =
                    start[1];


                const endLat =
                    end[0];

                const endLng =
                    end[1];


                const midLat =
                    (
                        startLat +
                        endLat
                    ) /
                    2;


                const midLng =
                    (
                        startLng +
                        endLng
                    ) /
                    2;


                const latOffset =
                    (
                        endLng -
                        startLng
                    ) *
                    0.20;


                const lngOffset =
                    -(
                        endLat -
                        startLat
                    ) *
                    0.20;


                const controlLat =
                    midLat +
                    latOffset;


                const controlLng =
                    midLng +
                    lngOffset;


                for (
                    let i = 0;
                    i <= 100;
                    i++
                ) {

                    const t =
                        i / 100;


                    const lat =

                        Math.pow(
                            1 - t,
                            2
                        ) *
                            startLat +

                        2 *
                            (1 - t) *
                            t *
                            controlLat +

                        Math.pow(
                            t,
                            2
                        ) *
                            endLat;


                    const lng =

                        Math.pow(
                            1 - t,
                            2
                        ) *
                            startLng +

                        2 *
                            (1 - t) *
                            t *
                            controlLng +

                        Math.pow(
                            t,
                            2
                        ) *
                            endLng;


                    points.push(
                        [
                            lat,
                            lng
                        ]
                    );
                }


                return points;
            }


            // =================================================
            // LINHAS E MARCADORES
            // =================================================

            function drawRoutesAndMarkers() {

                // SEDE
                L.marker(
                    zengaHQ,
                    {

                        pane:
                            'pointsPane',

                        interactive:
                            false,

                        icon:
                            L.divIcon(
                                {

                                    className:
                                        'pulsing-marker hq',

                                    iconSize:
                                        [
                                            18,
                                            18
                                        ]
                                }
                            )
                    }
                ).addTo(
                    mapInstance
                );


                clientUFs.forEach(
                    (
                        uf,
                        index
                    ) => {

                        const loc =
                            ufCoordinates[
                                uf
                            ];


                        if (!loc) {
                            return;
                        }


                        const destination =
                            [
                                loc.lat,
                                loc.lon
                            ];


                        // Paraná é a sede.
                        // Não desenha linha
                        // ligando PR a ele mesmo.
                        if (
                            uf !==
                            'PR'
                        ) {

                            const latlngs =
                                getArc(
                                    zengaHQ,
                                    destination
                                );


                            const line =
                                L.polyline(
                                    latlngs,
                                    {

                                        pane:
                                            'routesPane',

                                        color:
                                            '#15aaf5',

                                        weight:
                                            2.2,

                                        opacity:
                                            0.82,

                                        interactive:
                                            false,

                                        lineCap:
                                            'round',

                                        lineJoin:
                                            'round'

                                    }
                                )
                                    .addTo(
                                        mapInstance
                                    );


                            const path =
                                line.getElement();


                            if (path) {

                                path
                                    .classList
                                    .add(
                                        'map-line-path'
                                    );


                                path.style
                                    .animationDelay =
                                    `${index * 0.1}s`;
                            }
                        }


                        L.marker(
                            destination,
                            {

                                pane:
                                    'pointsPane',

                                interactive:
                                    false,

                                icon:
                                    L.divIcon(
                                        {

                                            className:
                                                'pulsing-marker',

                                            iconSize:
                                                [
                                                    14,
                                                    14
                                                ]

                                        }
                                    )
                            }
                        ).addTo(
                            mapInstance
                        );

                    }
                );
            }


            // =================================================
            // GEOJSON
            //
            // Sem tiles.
            // Sem CARTO.
            // Sem API key.
            // =================================================

            const countriesURL =
                'https://cdn.jsdelivr.net/gh/johan/world.geo.json@master/countries.geo.json';


            const brazilStatesURL =
                'https://cdn.jsdelivr.net/gh/henriquemalvar/br-geojson@main/dist/estados.geojson';


            // =================================================
            // PAÍSES
            // =================================================

            const loadCountries =
                fetch(
                    countriesURL
                )
                    .then(
                        response => {

                            if (
                                !response.ok
                            ) {

                                throw new Error(
                                    'Falha ao carregar países'
                                );
                            }


                            return response
                                .json();
                        }
                    )
                    .then(
                        data => {

                            const nearbyCountries =
                                {

                                    type:
                                        'FeatureCollection',

                                    features:
                                        data.features
                                            .filter(
                                                feature => {

                                                    const name =

                                                        feature
                                                            .properties
                                                            ?.name ||

                                                        feature
                                                            .id ||

                                                        '';


                                                    return [
                                                        'Argentina',
                                                        'Bolivia',
                                                        'Brazil',
                                                        'Chile',
                                                        'Colombia',
                                                        'Ecuador',
                                                        'Guyana',
                                                        'Paraguay',
                                                        'Peru',
                                                        'Suriname',
                                                        'Uruguay',
                                                        'Venezuela'

                                                    ].includes(
                                                        name
                                                    );
                                                }
                                            )
                                };


                            L.geoJSON(
                                nearbyCountries,
                                {

                                    pane:
                                        'countriesPane',

                                    interactive:
                                        false,

                                    style: {

                                        fillColor:
                                            '#fffdfb',

                                        fillOpacity:
                                            1,

                                        color:
                                            '#eadadb',

                                        opacity:
                                            0.85,

                                        weight:
                                            0.8

                                    }

                                }
                            ).addTo(
                                mapInstance
                            );

                        }
                    )
                    .catch(
                        error => {

                            console.warn(
                                'Não foi possível carregar os países do mapa:',
                                error
                            );

                        }
                    );


            // =================================================
            // ESTADOS BRASILEIROS
            // =================================================

            const loadStates =
                fetch(
                    brazilStatesURL
                )
                    .then(
                        response => {

                            if (
                                !response.ok
                            ) {

                                throw new Error(
                                    'Falha ao carregar estados'
                                );
                            }


                            return response
                                .json();
                        }
                    )
                    .then(
                        data => {

                            L.geoJSON(
                                data,
                                {

                                    pane:
                                        'statesPane',

                                    interactive:
                                        false,

                                    style: {

                                        fillColor:
                                            '#fffdfb',

                                        fillOpacity:
                                            1,

                                        color:
                                            '#efdcdc',

                                        opacity:
                                            0.95,

                                        weight:
                                            0.85

                                    }

                                }
                            ).addTo(
                                mapInstance
                            );

                        }
                    )
                    .catch(
                        error => {

                            console.warn(
                                'Não foi possível carregar os estados do Brasil:',
                                error
                            );

                        }
                    );


            // =================================================
            // FINALIZAÇÃO DO MAPA
            // =================================================

            Promise.allSettled(
                [
                    loadCountries,
                    loadStates
                ]
            ).then(
                () => {

                    // Desenha rotas depois
                    // para ficarem acima do mapa.
                    drawRoutesAndMarkers();


                    // ==========================================
                    // ENQUADRAMENTO
                    //
                    // ESTE É O AJUSTE PRINCIPAL:
                    //
                    // zoom 4
                    //
                    // Não existe mais:
                    //
                    // zoomSnap: 0.01
                    // zoomDelta: 0.01
                    //
                    // Isso deixa o Brasil menor
                    // e recupera o enquadramento
                    // do mapa antigo.
                    // ==========================================

                    mapInstance.setView(
                        [
                            -15.5,
                            -50.0
                        ],
                        4,
                        {
                            animate:
                                false
                        }
                    );


                    setTimeout(
                        () => {

                            mapInstance
                                .invalidateSize(
                                    false
                                );

                        },
                        100
                    );


                    setTimeout(
                        () => {

                            mapInstance
                                .invalidateSize(
                                    false
                                );

                        },
                        500
                    );

                }
            );


        } catch (error) {

            console.error(
                'Erro ao carregar o mapa estático:',
                error
            );
        }
    }


    // =========================================================
    // FAQ
    // =========================================================

    const faqItems =
        document.querySelectorAll(
            '.faq-item'
        );


    if (
        faqItems.length >
        0
    ) {

        faqItems.forEach(
            clickedItem => {

                const question =
                    clickedItem
                        .querySelector(
                            '.faq-question'
                        );


                const answer =
                    clickedItem
                        .querySelector(
                            '.faq-answer'
                        );


                if (
                    question &&
                    answer
                ) {

                    question
                        .addEventListener(
                            'click',
                            () => {

                                const isCurrentlyActive =
                                    clickedItem
                                        .classList
                                        .contains(
                                            'active'
                                        );


                                faqItems
                                    .forEach(
                                        item => {

                                            if (
                                                item !==
                                                clickedItem
                                            ) {

                                                item
                                                    .classList
                                                    .remove(
                                                        'active'
                                                    );


                                                const itemAnswer =
                                                    item
                                                        .querySelector(
                                                            '.faq-answer'
                                                        );


                                                if (
                                                    itemAnswer
                                                ) {

                                                    itemAnswer
                                                        .style
                                                        .maxHeight =
                                                        null;
                                                }
                                            }

                                        }
                                    );


                                if (
                                    isCurrentlyActive
                                ) {

                                    clickedItem
                                        .classList
                                        .remove(
                                            'active'
                                        );


                                    answer
                                        .style
                                        .maxHeight =
                                        null;

                                } else {

                                    clickedItem
                                        .classList
                                        .add(
                                            'active'
                                        );


                                    setTimeout(
                                        () => {

                                            answer
                                                .style
                                                .maxHeight =
                                                `${answer.scrollHeight}px`;


                                            if (
                                                clickedItem
                                                    .classList
                                                    .contains(
                                                        'faq-canva-item'
                                                    )
                                            ) {

                                                clickedItem
                                                    .scrollIntoView(
                                                        {

                                                            behavior:
                                                                'smooth',

                                                            block:
                                                                'start'
                                                        }
                                                    );
                                            }

                                        },
                                        10
                                    );
                                }

                            }
                        );
                }

            }
        );


        window.addEventListener(
            'resize',
            () => {

                faqItems
                    .forEach(
                        item => {

                            if (
                                item
                                    .classList
                                    .contains(
                                        'active'
                                    )
                            ) {

                                const answer =
                                    item
                                        .querySelector(
                                            '.faq-answer'
                                        );


                                if (
                                    answer
                                ) {

                                    answer
                                        .style
                                        .maxHeight =
                                        `${answer.scrollHeight}px`;
                                }
                            }

                        }
                    );

            }
        );


        document
            .querySelectorAll(
                '.faq-canva-frame iframe'
            )
            .forEach(
                iframe => {

                    iframe
                        .addEventListener(
                            'load',
                            () => {

                                setTimeout(
                                    () => {

                                        faqItems
                                            .forEach(
                                                item => {

                                                    if (
                                                        item
                                                            .classList
                                                            .contains(
                                                                'active'
                                                            )
                                                    ) {

                                                        const answer =
                                                            item
                                                                .querySelector(
                                                                    '.faq-answer'
                                                                );


                                                        if (
                                                            answer
                                                        ) {

                                                            answer
                                                                .style
                                                                .maxHeight =
                                                                `${answer.scrollHeight}px`;
                                                        }
                                                    }

                                                }
                                            );

                                    },
                                    120
                                );

                            }
                        );

                }
            );
    }


    // =========================================================
    // FEATHER ICONS
    // =========================================================

    try {

        feather.replace();

    } catch (e) {}

});