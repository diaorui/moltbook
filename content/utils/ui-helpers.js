/**
 * UI helpers for content scripts
 * Provides unified toast notifications
 */

(function() {
  'use strict';

  /**
   * Show toast notification
   * @param {string} message - Toast message
   * @param {string} type - 'success', 'error', or 'info'
   */
  function showToast(message, type = 'info') {
    // Remove existing toasts
    const existingToast = document.querySelector('.moltbook-toast');
    if (existingToast) {
      existingToast.remove();
    }

    // Make URLs clickable
    const messageWithLinks = message.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" style="color: white; text-decoration: underline;">$1</a>'
    );

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `moltbook-toast moltbook-toast-${type}`;
    toast.innerHTML = messageWithLinks;

    // Check if message has links
    const hasLink = message.includes('http');

    // Add styles
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      maxWidth: 'calc(100vw - 80px)',
      width: 'auto',
      padding: '12px 24px',
      borderRadius: '8px',
      backgroundColor: type === 'success' ? '#10b981' :
                       type === 'error' ? '#ef4444' : '#3b82f6',
      color: 'white',
      fontSize: '14px',
      fontWeight: '500',
      zIndex: '10002',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      animation: 'slideIn 0.3s ease-out',
      opacity: '0',
      transition: 'opacity 0.3s',
      wordWrap: 'break-word',
      overflowWrap: 'break-word'
    });

    // Add animation keyframes if not already present
    if (!document.querySelector('#moltbook-toast-styles')) {
      const style = document.createElement('style');
      style.id = 'moltbook-toast-styles';
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `;
      document.head.appendChild(style);
    }

    // Add to DOM
    document.body.appendChild(toast);

    // Animate in
    setTimeout(() => {
      toast.style.opacity = '1';
    }, 10);

    // Remove after delay - longer for messages with links
    const delay = hasLink && type === 'error' ? 8000 : 3000;
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, delay);
  }

  /**
   * Show login required toast with helpful message
   * User will manually retry the action after logging in
   * @param {string} actionDescription - What the user was trying to do (unused, for backwards compatibility)
   */
  function showLoginRequired(actionDescription = 'perform this action') {
    showToast('Login required. Click the Moltbook extension icon to log in.', 'info');
  }

  // Expose functions to global scope
  window.showToast = showToast;
  window.showLoginRequired = showLoginRequired;
})();
