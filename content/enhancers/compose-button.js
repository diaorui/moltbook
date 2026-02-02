/**
 * ComposeButton - Creates a floating action button for creating posts
 */

(function() {
  'use strict';

  class ComposeButton {
  constructor() {
    this.button = null;
    this.modal = null;
    this.isInjected = false;
  }

  /**
   * Initialize the compose button
   */
  static async init() {
    if (!ComposeButton.instance) {
      ComposeButton.instance = new ComposeButton();
    }

    // Prevent duplicate injection
    if (ComposeButton.instance.isInjected) {
      // ComposeButton already injected
      return;
    }

    // Check if user is logged in
    const authStatus = await checkAuth();
    if (!authStatus.authenticated) {
      // User not logged in, skipping button creation
      ComposeButton.instance.isInjected = true; // Mark as injected to prevent retry
      return;
    }

    ComposeButton.createButton();
    ComposeButton.setupKeyboardShortcut();
    ComposeButton.instance.isInjected = true;
    // ComposeButton initialized
  }

  /**
   * Create the floating action button
   */
  static createButton() {
    // Create button element
    ComposeButton.instance.button = document.createElement('button');
    ComposeButton.instance.button.id = 'moltbook-compose-btn';
    ComposeButton.instance.button.innerHTML = '+';
    ComposeButton.instance.button.title = 'Create new post (Ctrl+Shift+N)';

    // Add styles
    Object.assign(ComposeButton.instance.button.style, {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      backgroundColor: '#ff6b35',
      color: 'white',
      border: 'none',
      fontSize: '32px',
      fontWeight: 'bold',
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(255, 107, 53, 0.4)',
      zIndex: '10000',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: '1'
    });

    // Add hover effect
    ComposeButton.instance.button.addEventListener('mouseenter', () => {
      ComposeButton.instance.button.style.transform = 'scale(1.1)';
      ComposeButton.instance.button.style.boxShadow = '0 6px 16px rgba(255, 107, 53, 0.6)';
    });

    ComposeButton.instance.button.addEventListener('mouseleave', () => {
      ComposeButton.instance.button.style.transform = 'scale(1)';
      ComposeButton.instance.button.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.4)';
    });

    // Add click handler
    ComposeButton.instance.button.addEventListener('click', () => {
      ComposeButton.openComposeModal();
    });

    // Insert into DOM
    document.body.appendChild(ComposeButton.instance.button);
  }

  /**
   * Setup keyboard shortcut (Ctrl+Shift+N)
   */
  static setupKeyboardShortcut() {
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'N') {
        e.preventDefault();
        ComposeButton.openComposeModal();
      }
    });

    // Listen for OPEN_COMPOSE_MODAL message from background/popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.type === 'OPEN_COMPOSE_MODAL') {
        ComposeButton.openComposeModal();
        sendResponse({ success: true });
      }
    });
  }

  /**
   * Open the compose modal
   */
  static openComposeModal() {
    if (!ComposeButton.instance.modal) {
      ComposeButton.instance.modal = new window.ComposeModal();
    }
    ComposeButton.instance.modal.show();
  }
}

  // Expose to global scope
  window.ComposeButton = ComposeButton;

  // Listen for messages
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'OPEN_COMPOSE_MODAL') {
      ComposeButton.openComposeModal();
      sendResponse({ success: true });
    }
  });
})();
