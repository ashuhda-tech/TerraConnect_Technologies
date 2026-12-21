(function () {
    // =========================================================
    // GLOBAL MOBILE DISPLAY CONFIG — Edit ONLY this block!
    // Every HTML page referencing ./mobile_display.js updates
    // automatically on your next GitHub commit.
    // =========================================================
    const CONFIG = {
        enabled: true,           // true = force desktop layout on phones
        desktopWidth: 1280,      // 1280 keeps desktop layout on all pages (index, solutions, ambient_view)
                                 // Use 980 if you want a narrower canvas closer to Chrome's default
        zoomPercent: 130,        // 110 = 110% zoom relative to fit-to-screen desktop view
        minScale: 0.2,
        maxScale: 3.0,
        userScalable: 'yes',     // keeps pinch-to-zoom enabled
        phoneMaxShortSide: 650   // CSS px threshold so desktop PCs/laptops stay untouched
    };

    if (!CONFIG.enabled) return;

    function isMobileDevice() {
        const ua = navigator.userAgent || '';
        const isMobileUA = /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
        const shortSide = Math.min(window.screen.width || 0, window.screen.height || 0);
        const isTouch = (navigator.maxTouchPoints || 0) > 0 ||
            (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

        return isMobileUA || (isTouch && shortSide > 0 && shortSide <= CONFIG.phoneMaxShortSide);
    }

    function hideCustomCursorOnTouch() {
        // Because desktopWidth > 768px disables the mobile @media cursor rule,
        // hide the custom gold cursor on touch screens so it doesn't freeze on tap.
        if (document.getElementById('harpia-mobile-cursor-fix')) return;
        const style = document.createElement('style');
        style.id = 'harpia-mobile-cursor-fix';
        style.textContent = `
            .cursor-dot, .cursor-outline { display: none !important; }
            * { cursor: auto !important; }
        `;
        document.head.appendChild(style);
    }

    function applyDesktopViewport() {
        if (!isMobileDevice()) return;

        let meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            document.head.appendChild(meta);
        }

        const isLandscape = window.matchMedia && window.matchMedia('(orientation: landscape)').matches;
        const screenIsPortrait = window.screen.height >= window.screen.width;
        let physicalWidth = window.screen.width || 390;

        // Handle mobile browsers that don't swap screen.width/height on rotation
        if (isLandscape && screenIsPortrait) {
            physicalWidth = window.screen.height;
        } else if (!isLandscape && !screenIsPortrait) {
            physicalWidth = window.screen.height;
        }

        const fitScale = physicalWidth / CONFIG.desktopWidth;
        const targetScale = Math.min(
            CONFIG.maxScale,
            Math.max(CONFIG.minScale, fitScale * (CONFIG.zoomPercent / 100))
        );

        meta.setAttribute(
            'content',
            `width=${CONFIG.desktopWidth}, initial-scale=${targetScale.toFixed(3)}, minimum-scale=${CONFIG.minScale}, maximum-scale=${CONFIG.maxScale}, user-scalable=${CONFIG.userScalable}`
        );

        hideCustomCursorOnTouch();
    }

    // Run synchronously in <head> before first paint
    applyDesktopViewport();

    // Recalculate cleanly if the phone is rotated
    window.addEventListener('orientationchange', () => {
        setTimeout(applyDesktopViewport, 120);
    });
})();
