/**
 * Accessibility Helper — WCAG 2.1 AA compliance utilities.
 *
 * Pure functions for focus management, screen-reader announcements,
 * and motion-preference detection.
 */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let _ariaLiveRegion = null;
let _ariaIdCounter = 0;

/**
 * Get or create the shared aria-live region for screen-reader announcements.
 * @returns {HTMLElement}
 */
function getAriaLiveRegion() {
  if (_ariaLiveRegion && document.body.contains(_ariaLiveRegion)) {
    return _ariaLiveRegion;
  }

  let region = document.getElementById('csnp-aria-live');
  if (!region) {
    region = document.createElement('div');
    region.id = 'csnp-aria-live';
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    region.style.cssText =
      'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';
    document.body.appendChild(region);
  }

  _ariaLiveRegion = region;
  return region;
}

/**
 * Trap focus within a container element (for modals, dialogs).
 * Returns a cleanup function that removes the event listener.
 *
 * @param {HTMLElement|null} containerElement
 * @returns {function|null} cleanup function, or null if container is invalid
 */
export function trapFocus(containerElement) {
  if (!containerElement || !(containerElement instanceof HTMLElement)) {
    return null;
  }

  const focusable = getFocusableElements(containerElement);
  if (focusable.length === 0) return null;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  function handleKeyDown(e) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  containerElement.addEventListener('keydown', handleKeyDown);

  return function cleanup() {
    containerElement.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Restore focus to a previously focused element.
 * @param {HTMLElement|null} previousFocusElement
 */
export function restoreFocus(previousFocusElement) {
  if (
    previousFocusElement &&
    previousFocusElement instanceof HTMLElement &&
    typeof previousFocusElement.focus === 'function'
  ) {
    previousFocusElement.focus();
  }
}

/**
 * Generate a unique ID for aria-labelledby / aria-describedby.
 * @param {string} prefix
 * @returns {string}
 */
export function generateAriaId(prefix) {
  _ariaIdCounter += 1;
  return `${prefix || 'aria'}-${_ariaIdCounter}-${Date.now().toString(36)}`;
}

/**
 * Announce a message to screen readers via an aria-live region.
 * @param {string} message
 * @param {'polite'|'assertive'} [priority='polite']
 */
export function announceToScreenReader(message, priority) {
  if (!message) return;

  const region = getAriaLiveRegion();
  region.setAttribute('aria-live', priority || 'polite');

  // Clear then set to trigger re-announcement
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });

  // Reset to polite after a timeout so assertive doesn't persist
  if (priority === 'assertive') {
    setTimeout(() => {
      region.setAttribute('aria-live', 'polite');
    }, 1000);
  }
}

/**
 * Check if the user prefers reduced motion.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Get all focusable elements within a container.
 * @param {HTMLElement|null} container
 * @returns {HTMLElement[]}
 */
export function getFocusableElements(container) {
  if (!container || !(container instanceof HTMLElement)) {
    return [];
  }

  try {
    const elements = container.querySelectorAll(FOCUSABLE_SELECTOR);
    return Array.from(elements).filter(
      (el) => el.offsetParent !== null || el.tagName === 'BODY'
    );
  } catch {
    return [];
  }
}

/**
 * Focus the first invalid form field within a form element.
 * @param {HTMLFormElement|null} formElement
 */
export function focusFirstInvalid(formElement) {
  if (!formElement || !(formElement instanceof HTMLFormElement)) {
    return;
  }

  try {
    const ariaInvalid = formElement.querySelector('[aria-invalid="true"]');
    if (ariaInvalid && typeof ariaInvalid.focus === 'function') {
      ariaInvalid.focus();
      return;
    }

    const cssInvalid = formElement.querySelector(':invalid');
    if (cssInvalid && typeof cssInvalid.focus === 'function') {
      cssInvalid.focus();
    }
  } catch {
    // Silently fail — focus is best-effort
  }
}
