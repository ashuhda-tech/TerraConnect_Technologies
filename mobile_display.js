(function () {
    // =========================================================
    // GLOBAL MOBILE DISPLAY CONFIG — Edit ONLY this block!
    // Every HTML page referencing ./mobile_display.js updates
    // automatically on your next GitHub commit.
    // =========================================================
    const CONFIG = {
        enabled: true,                  // true = force desktop layout fitted to each phone
        desktopWidth: 1280,             // Base desktop canvas width at zoomPercent: 100
        zoomPercent: 110,               // Scales elements proportionally while keeping exact phone fit
                                        // 100 = 1280px fit | 110 = 10% larger elements | 85 = 15% smaller
        minLayoutWidth: 1201,           // Prevents crossing desktop breakpoints:
                                        // 1201 = keeps ALL pages in desktop mode (incl. solutions.html)
                                        // 1025 = keeps index.html & ambient_view.html in desktop mode
                                        //  901 = keeps ambient_view.html in desktop mode (pure proportional scale)
        scaleRemBeyondMinWidth: true,   // Scales root rem font-size for any zoom above the minLayoutWidth cap
        minScale: 0.15,
        maxScale: 3.0,
        userScalable: 'yes',            // Keeps pinch-to-zoom available
        phoneMaxShortSide: 650          // CSS px threshold so desktops/laptops stay untouched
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

    function getPhoneWidth() {
        let isLandscape = false;
        if (window.screen.orientation && typeof window.screen.orientation.type === 'string') {
            isLandscape = window.screen.orientation.type.startsWith('landscape');
        } else if (window.matchMedia) {
            isLandscape = window.matchMedia('(orientation: landscape)').matches;
        } else {
            isLandscape = window.innerWidth > window.innerHeight;
        }

        const w = window.screen.width || 390;
        const h = window.screen.height || 844;
        const shortSide = Math.min(w, h);
        const longSide = Math.max(w, h);

        return isLandscape ? longSide : shortSide;
    }

    function applyMobileStyles(extraFontScale) {
        let style = document.getElementById('harpia-mobile-display-fix');
        if (!style) {
            style = document.createElement('style');
            style.id = 'harpia-mobile-display-fix';
            document.head.appendChild(style);
        }

        // Prevent Android Chrome / iOS Safari font-boosting from unevenly enlarging text
        const rootFontRule =
            CONFIG.scaleRemBeyondMinWidth && Math.abs(extraFontScale - 1) > 0.005
                ? `html { font-size: ${(16 * extraFontScale).toFixed(2)}px !important; }`
                : '';

        style.textContent = `
            html {
                -webkit-text-size-adjust: 100%;
                text-size-adjust: 100%;
            }
            ${rootFontRule}
            .cursor-dot, .cursor-outline { display: none !important; }
            * { cursor: auto !important; }
        `;
    }

    let lastAppliedSignature = '';

    function applyDesktopViewport() {
        if (!isMobileDevice()) return;

        const phoneWidth = getPhoneWidth();
        const scaleFactor = Math.max(0.25, CONFIG.zoomPercent / 100);

        // Shrink layout width to enlarge elements while staying fitted to the phone screen
        const rawLayoutWidth = Math.round(CONFIG.desktopWidth / scaleFactor);
        const layoutWidth = Math.max(CONFIG.minLayoutWidth, rawLayoutWidth);

        // Floor to 4 decimals so layoutWidth * fitScale never exceeds phoneWidth
        const rawFitScale = phoneWidth / layoutWidth;
        const fitScale = Math.min(
            CONFIG.maxScale,
            Math.max(0.1, Math.floor(rawFitScale * 10000) / 10000)
        );
        const safeMinScale = Math.min(CONFIG.minScale, fitScale);

        // If minLayoutWidth capped the width reduction, apply the remaining zoom to rem scale
        const widthScale = CONFIG.desktopWidth / layoutWidth;
        const extraFontScale = scaleFactor / widthScale;

        const signature = `${phoneWidth}|${layoutWidth}|${fitScale}|${extraFontScale.toFixed(3)}`;
        if (signature === lastAppliedSignature) return;
        lastAppliedSignature = signature;

        let meta = document.querySelector('meta[name="viewport"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            document.head.appendChild(meta);
        }

        meta.setAttribute(
            'content',
            `width=${layoutWidth}, initial-scale=${fitScale}, minimum-scale=${safeMinScale}, maximum-scale=${CONFIG.maxScale}, user-scalable=${CONFIG.userScalable}`
        );

        applyMobileStyles(extraFontScale);

        // Handy readout for checking active values in mobile DevTools
        window.HARPIA_MOBILE_DISPLAY = {
            phoneWidth,
            layoutWidth,
            initialScale: fitScale,
            widthScale: +widthScale.toFixed(3),
            extraFontScale: +extraFontScale.toFixed(3)
        };
    }

    // Run synchronously in <head> before first paint
    applyDesktopViewport();

    // Recalculate when the phone rotates (avoids firing on URL-bar scroll resize)
    let rotateTimer = null;
    const handleOrientation = () => {
        clearTimeout(rotateTimer);
        rotateTimer = setTimeout(applyDesktopViewport, 150);
    };

    window.addEventListener('orientationchange', handleOrientation);
    if (window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
        window.screen.orientation.addEventListener('change', handleOrientation);
    }
})();
