/**
 * Prevents default browser scaling and zooming behavior.
 * 
 * This function:
 * - Updates viewport meta tag to disable user scaling
 * - Prevents touch gesture zoom (pinch, double-tap)
 * - Prevents keyboard zoom shortcuts (Ctrl/Cmd + +/-)
 * - Prevents wheel zoom when not handled by the application
 * - Handles touch events to prevent default zoom behavior
 */
export function preventBrowserPanZoom(): void {
  // Update viewport meta tag
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) {
    viewport.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
    );
  } else {
    const meta = document.createElement('meta');
    meta.name = 'viewport';
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
    document.head.appendChild(meta);
  }

  // Prevent double-tap zoom on iOS
  let lastTouchEnd = 0;
  const preventDoubleTapZoom = (e: TouchEvent) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  };

  // Prevent pinch zoom
  const preventPinchZoom = (e: TouchEvent) => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  };

  // Prevent keyboard zoom (Ctrl/Cmd + +/-)
  const preventKeyboardZoom = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
      // Only prevent if it's a zoom shortcut, not if it's being handled by the app
      // The app's PanZoomController will handle Ctrl/Cmd + +/- for canvas zoom
      // We only prevent browser zoom, not application zoom
      if (e.target === document.body || e.target === document.documentElement) {
        e.preventDefault();
      }
    }
  };

  // Prevent wheel zoom when Ctrl/Cmd is pressed (browser default)
  // This prevents browser zoom globally. Canvas zoom still works because:
  // - Canvas has its own wheel event listener attached directly to the canvas element
  // - The event still reaches the canvas handler, which processes it for canvas zoom
  // - We're only preventing the browser's default zoom behavior, not the event itself
  const preventWheelZoom = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
    }
  };

  // Add event listeners
  document.addEventListener('touchstart', preventPinchZoom, { passive: false });
  document.addEventListener('touchend', preventDoubleTapZoom, { passive: false });
  document.addEventListener('keydown', preventKeyboardZoom);
  document.addEventListener('wheel', preventWheelZoom, { passive: false });

  // Prevent context menu zoom on long press (mobile)
  document.addEventListener('contextmenu', (e) => {
    if (e.target === document.body || e.target === document.documentElement) {
      e.preventDefault();
    }
  });

  // Prevent text selection that might trigger zoom on some browsers
  document.addEventListener('selectstart', (e) => {
    if (e.target === document.body || e.target === document.documentElement) {
      e.preventDefault();
    }
  });
}

