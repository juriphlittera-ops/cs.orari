/**
 * ShiftFlow Mobile Enhancements
 * Adds mobile-friendly interactions without modifying the original app code
 */

(function() {
  'use strict';

  // ===== Utility Functions =====
  const isMobile = () => window.innerWidth < 768;
  const isTouchDevice = () => 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // ===== Mobile Sidebar Toggle =====
  // The sidebar is converted to a bottom nav via CSS, so we don't need a hamburger menu.
  // This function is kept as a placeholder for future expansion (e.g., a slide-out settings panel).
  function createMobileSidebarToggle() {
    // No-op: Bottom nav provides all navigation on mobile
  }

  // ===== Mobile Viewport Height Fix =====
  function setMobileViewportHeight() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
  }

  // ===== iOS Safari Bottom Bar Fix =====
  function setupIOSViewportFix() {
    // Prevent iOS Safari from zooming on input focus
    const metaViewport = document.querySelector('meta[name="viewport"]');
    if (metaViewport && isTouchDevice()) {
      metaViewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    }
  }

  // ===== Touch Gesture Support for Schedule =====
  function setupScheduleSwipeGestures() {
    const scheduleContainer = document.querySelector('[class*="Schedule"], [class*="schedule"]');
    if (!scheduleContainer) return;

    let startX = 0;
    let startY = 0;
    let isHorizontalScroll = false;

    scheduleContainer.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isHorizontalScroll = false;
    }, { passive: true });

    scheduleContainer.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) return;

      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const diffX = startX - currentX;
      const diffY = startY - currentY;

      // Determine scroll direction
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
        isHorizontalScroll = true;
      }

      // Allow horizontal scrolling of the schedule
      if (isHorizontalScroll) {
        scheduleContainer.style.overflowX = 'auto';
      }
    }, { passive: true });
  }

  // ===== Bottom Navigation Active State =====
  function setupBottomNavActiveStates() {
    const sidebar = document.querySelector('[class*="w-[56px]"][class*="flex-shrink-0"][class*="h-screen"]');
    if (!sidebar) return;

    const buttons = sidebar.querySelectorAll('button');
    buttons.forEach((btn) => {
      btn.addEventListener('click', function() {
        buttons.forEach(b => b.style.background = '');
        this.style.background = '#eff6ff';
      });
    });
  }

  // ===== Modal Improvements for Mobile =====
  function setupMobileModals() {
    // Close modals on backdrop tap
    document.addEventListener('click', (e) => {
      if (isMobile() && e.target.matches('[class*="bg-black/30"][class*="backdrop-blur"]')) {
        // Find and click the cancel/close button if exists
        const modal = e.target.closest('[class*="fixed inset-0"]');
        if (modal) {
          const closeBtn = modal.querySelector('button');
          if (closeBtn) closeBtn.click();
        }
      }
    });
  }

  // ===== Pull-to-Refresh Prevention (keeps app feel) =====
  function preventPullToRefresh() {
    document.body.style.overscrollBehaviorY = 'contain';
  }

  // ===== Double-tap Zoom Prevention =====
  function preventDoubleTapZoom() {
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    }, { passive: false });
  }

  // ===== Active Touch Feedback =====
  function addTouchFeedback() {
    document.addEventListener('touchstart', (e) => {
      const target = e.target.closest('button, [class*="cursor-pointer"]');
      if (target) {
        target.style.transition = 'transform 0.1s ease';
        target.style.transform = 'scale(0.97)';
      }
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      const target = e.target.closest('button, [class*="cursor-pointer"]');
      if (target) {
        target.style.transform = 'scale(1)';
        setTimeout(() => {
          target.style.transition = '';
        }, 100);
      }
    }, { passive: true });
  }

  // ===== Focus Management for Mobile Inputs =====
  function setupInputFocusManagement() {
    document.addEventListener('focusin', (e) => {
      if (isMobile() && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
        // Scroll element into view with some padding
        setTimeout(() => {
          e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      }
    });
  }

  // ===== Initialize =====
  function init() {
    // Wait for React app to mount
    const checkRoot = setInterval(() => {
      if (document.getElementById('root') && document.getElementById('root').children.length > 0) {
        clearInterval(checkRoot);

        // Run all mobile enhancements
        createMobileSidebarToggle();
        setMobileViewportHeight();
        setupIOSViewportFix();
        setupScheduleSwipeGestures();
        setupBottomNavActiveStates();
        setupMobileModals();
        preventPullToRefresh();
        preventDoubleTapZoom();
        addTouchFeedback();
        setupInputFocusManagement();

        // Re-run on resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
          clearTimeout(resizeTimeout);
          resizeTimeout = setTimeout(() => {
            setMobileViewportHeight();
          }, 150);
        });
      }
    }, 100);

    // Timeout after 10 seconds
    setTimeout(() => clearInterval(checkRoot), 10000);
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
