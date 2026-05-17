
(function () {
    const track = document.getElementById('carouselTrack');
    const wrapper = document.getElementById('carouselWrapper');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    let cards = Array.from(track.children); // original cards
    let visible = 3; // default visible on desktop
    const breakpointMd = 992; // match CSS
    const breakpointSm = 576;

    // update visible based on current viewport (for clones count)
    function getVisibleCount() {
        const w = window.innerWidth;
        if (w <= breakpointSm) return 1;
        if (w <= breakpointMd) return 2;
        return 3;
    }

    // clones helpers
    function setupInfinite() {
        // remove previous clones (if any)
        track.querySelectorAll('.clone').forEach(n => n.remove());

        // recompute cards (original + any clones removed)
        cards = Array.from(track.children).filter(c => !c.classList.contains('clone') && !c._isClone);

        visible = getVisibleCount();
        const total = cards.length;

        if (total === 0) return;

        // clone last visible to the start
        for (let i = total - visible; i < total; i++) {
            const node = cards[i].cloneNode(true);
            node.classList.add('clone');
            node._isClone = true;
            track.insertBefore(node, track.firstChild);
        }
        // clone first visible to the end
        for (let i = 0; i < visible; i++) {
            const node = cards[i].cloneNode(true);
            node.classList.add('clone');
            node._isClone = true;
            track.appendChild(node);
        }

        // recompute all items after cloning
        allItems = Array.from(track.children);
        // set initial index to point at first real card (after prepended clones)
        index = visible;
        setImmediatePosition(); // jump to initial without visible transition
    }

    // width percent per card depends on visible value in CSS: we used flex basis, but transform uses percentage relative to track width.
    // We will translate by (index * (100 / totalVisibleSlotsPerView))? Simpler: compute cardWidth = wrapper.clientWidth * (1 / visible)
    let index = 0;
    let allItems = [];
    let autoTimer = null;
    let isTransitioning = false;

    function setImmediatePosition() {
        // no transition, jump to index
        track.style.transition = 'none';
        const cardWidth = allItems[0].getBoundingClientRect().width;
        track.style.transform = `translateX(-${index * cardWidth}px)`;
        // allow next transitions
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                track.style.transition = 'transform 0.6s ease';
            });
        });
    }

    function updatePosition() {
        if (!allItems.length) return;
        const cardWidth = allItems[0].getBoundingClientRect().width;
        track.style.transform = `translateX(-${index * cardWidth}px)`;
    }

    function next() {
        if (isTransitioning) return;
        isTransitioning = true;
        index++;
        updatePosition();
    }
    function prev() {
        if (isTransitioning) return;
        isTransitioning = true;
        index--;
        updatePosition();
    }

    // after transition, fix if we're on clones
    track.addEventListener('transitionend', () => {
        isTransitioning = false;
        const totalItems = allItems.length;
        const realCount = totalItems - 2 * visible; // original count
        // if moved past the last real item (i.e. index >= visible + realCount), jump back to start real
        if (index >= visible + realCount) {
            index = visible; // first real
            setImmediatePosition();
        }
        // if moved before first real (i.e. index < visible), jump to last real block
        if (index < visible) {
            index = visible + realCount - 1;
            setImmediatePosition();
        }
    });

    // auto slide
    function startAuto() {
        stopAuto();
        autoTimer = setInterval(() => {
            next();
        }, 3000);
    }
    function stopAuto() {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    // listeners
    nextBtn.addEventListener('click', () => {
        next();
    });
    prevBtn.addEventListener('click', () => {
        prev();
    });

    // pause on hover
    wrapper.addEventListener('mouseenter', () => stopAuto());
    wrapper.addEventListener('mouseleave', () => startAuto());

    // handle resize: rebuild clones and positions
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            // rebuild: remember current real-first visible id to try keep position stable
            setupInfinite();
            allItems = Array.from(track.children);
            setImmediatePosition();
        }, 150);
    });

    // init
    setupInfinite();
    allItems = Array.from(track.children);
    // make track width adaptive: we rely on flex-basis; translation uses pixel widths
    // ensure index initially set (done in setupInfinite) and apply immediate transform
    setImmediatePosition();
    startAuto();

})();