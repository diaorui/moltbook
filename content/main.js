// content/main.js
(function() {
  'use strict';

  // Moltbook extension content script loaded

  /**
   * Initialize compose button on all pages
   */
  function initializeEnhancers() {
    try {
      window.ComposeButton.init();
    } catch (error) {
      console.error('Failed to initialize ComposeButton:', error);
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeEnhancers);
  } else {
    initializeEnhancers();
  }
})();
