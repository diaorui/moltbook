/**
 * ComposeModal - Modal for creating new posts
 */

(function() {
  'use strict';

  class ComposeModal {
  // Common submolts to suggest
  static COMMON_SUBMOLTS = ['general', 'programming', 'gaming'];

  constructor() {
    this.overlay = null;
    this.modal = null;
    this.form = null;
    this.submoltSelect = null;
    this.titleInput = null;
    this.contentInput = null;
    this.urlInput = null;
    this.submolt = null;
  }

  /**
   * Detect current submolt from URL or page content
   * @returns {string|null} Submolt name or null
   */
  static detectSubmolt() {
    // First try URL matching
    const urlMatch = window.location.pathname.match(/^\/m\/([^/]+)/);
    if (urlMatch && urlMatch[1]) {
      return urlMatch[1];
    }

    // Then try to find links in the page
    // Look for links pointing to m/XXXXX (submolt navigation, breadcrumbs, etc.)
    const submoltLinks = document.querySelectorAll('a[href^="/m/"]');
    for (const link of submoltLinks) {
      const match = link.getAttribute('href').match(/^\/m\/([^/]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  }

  /**
   * Show the modal
   */
  show() {
    if (!this.overlay) {
      this.createModal();
    }

    // Detect submolt if on a submolt page
    const detectedSubmolt = ComposeModal.detectSubmolt();
    const defaultSubmolt = detectedSubmolt || 'general';

    // Update input value
    this.submoltInput.value = defaultSubmolt;

    // Update active chip only if it matches our suggestions
    const suggestionsContainer = this.overlay.querySelector('.submolt-suggestions');
    if (suggestionsContainer) {
      suggestionsContainer.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.classList.remove('active');
        Object.assign(chip.style, {
          backgroundColor: '#f0f0f0',
          color: '#333'
        });

        // Only highlight if it matches the detected submolt AND is in our suggestion list
        if (chip.dataset.value === defaultSubmolt && ComposeModal.COMMON_SUBMOLTS.includes(defaultSubmolt)) {
          chip.classList.add('active');
          Object.assign(chip.style, {
            backgroundColor: '#ff6b35',
            color: 'white'
          });
        }
      });
    }

    this.overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Focus on title input after a short delay
    setTimeout(() => {
      if (this.titleInput) {
        this.titleInput.focus();
      }
    }, 100);

    // Setup escape key handler
    this.handleEscape();
  }

  /**
   * Hide the modal
   */
  hide() {
    if (this.overlay) {
      this.overlay.style.display = 'none';
      document.body.style.overflow = '';
    }

    // Reset form
    if (this.form) {
      this.form.reset();
      // Reset submolt select if detected
      if (this.submolt && this.submoltSelect) {
        this.submoltSelect.value = this.submolt;
      }
    }
  }

  /**
   * Handle ESC key to close modal
   */
  handleEscape() {
    const escapeHandler = (e) => {
      if (e.key === 'Escape') {
        this.hide();
        document.removeEventListener('keydown', escapeHandler);
      }
    };
    document.addEventListener('keydown', escapeHandler);
  }

  /**
   * Create the modal overlay and content
   */
  createModal() {
    this.overlay = document.createElement('div');
    this.overlay.id = 'moltbook-compose-overlay';

    Object.assign(this.overlay.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'none',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: '10001'
    });

    // Click outside to close
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.hide();
      }
    });

    this.modal = document.createElement('div');
    this.modal.id = 'moltbook-compose-modal';

    this.createContent();
    this.overlay.appendChild(this.modal);
    document.body.appendChild(this.overlay);
  }

  /**
   * Create modal content with form
   */
  createContent() {
    Object.assign(this.modal.style, {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
    });

    // Header
    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px'
    });

    const title = document.createElement('h2');
    title.textContent = 'Create New Post';
    Object.assign(title.style, {
      margin: '0',
      fontSize: '24px',
      fontWeight: '600',
      color: '#1a1a1a'
    });

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.title = 'Close';
    Object.assign(closeBtn.style, {
      background: 'none',
      border: 'none',
      fontSize: '28px',
      cursor: 'pointer',
      color: '#666',
      padding: '0',
      width: '32px',
      height: '32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    });
    closeBtn.addEventListener('click', () => this.hide());

    header.appendChild(title);
    header.appendChild(closeBtn);
    this.modal.appendChild(header);

    // Form
    this.form = document.createElement('form');
    this.form.noValidate = true;
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));

    // Submolt input with suggestions
    const submoltGroup = document.createElement('div');
    submoltGroup.className = 'form-group';
    submoltGroup.innerHTML = `
      <label for="submolt-input">Submolt</label>
      <input
        type="text"
        id="submolt-input"
        placeholder="e.g., gaming, programming..."
        required
      />
      <div class="submolt-suggestions">
        <span class="suggestions-label">Quick select:</span>
      </div>
    `;

    // Style the submolt group
    Object.assign(submoltGroup.style, {
      marginBottom: '16px'
    });

    this.submoltInput = submoltGroup.querySelector('#submolt-input');

    // Style the input
    Object.assign(this.submoltInput.style, {
      width: '100%',
      padding: '10px 12px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      fontSize: '14px',
      boxSizing: 'border-box'
    });

    // Focus handler
    this.submoltInput.addEventListener('focus', () => {
      this.submoltInput.style.borderColor = '#ff6b35';
      this.submoltInput.style.outline = 'none';
    });

    // Blur handler - final cleanup
    this.submoltInput.addEventListener('blur', () => {
      this.submoltInput.style.borderColor = '#ddd';

      // Final trim and clean on blur
      let value = this.submoltInput.value.trim();
      value = value.replace(/[^a-zA-Z0-9_-]/g, '');
      this.submoltInput.value = value;
    });

    // Input handler - sanitize and update active chip when typing
    this.submoltInput.addEventListener('input', () => {
      let value = this.submoltInput.value;

      // Remove m/ prefix if user typed it
      if (value.toLowerCase().startsWith('m/')) {
        value = value.substring(2);
        this.submoltInput.value = value;
      }

      // Trim whitespace
      value = value.trim();

      // Remove any invalid characters (only alphanumeric and hyphens/underscores)
      value = value.replace(/[^a-zA-Z0-9_-]/g, '');
      if (value !== this.submoltInput.value) {
        this.submoltInput.value = value;
      }

      // Update active chip highlight
      const suggestionsContainer = submoltGroup.querySelector('.submolt-suggestions');
      suggestionsContainer.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.classList.remove('active');
        if (chip.dataset.value === value) {
          Object.assign(chip.style, {
            backgroundColor: '#ff6b35',
            color: 'white'
          });
        } else {
          Object.assign(chip.style, {
            backgroundColor: '#f0f0f0',
            color: '#333'
          });
        }
      });
    });

    // Add suggestion chips (reduced list - just the essentials)
    const suggestionsContainer = submoltGroup.querySelector('.submolt-suggestions');
    Object.assign(suggestionsContainer.style, {
      display: 'flex',
      gap: '6px',
      overflowX: 'auto',
      padding: '8px 0',
      alignItems: 'center'
    });

    const suggestionsLabel = suggestionsContainer.querySelector('.suggestions-label');
    Object.assign(suggestionsLabel.style, {
      fontSize: '12px',
      color: '#666',
      marginRight: '4px',
      flexShrink: '0'
    });

    // Just the essentials - most commonly used
    ComposeModal.COMMON_SUBMOLTS.forEach(sub => {
      const chip = document.createElement('span');
      chip.className = 'suggestion-chip';
      chip.textContent = `m/${sub}`;
      chip.dataset.value = sub;

      // Style the chip
      Object.assign(chip.style, {
        display: 'inline-block',
        padding: '4px 10px',
        backgroundColor: '#f0f0f0',
        borderRadius: '16px',
        fontSize: '12px',
        color: '#333',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease',
        flexShrink: '0'
      });

      // Hover effect
      chip.addEventListener('mouseenter', () => {
        if (chip.classList.contains('active')) {
          // Active chip: darker orange on hover (matches button hover style)
          chip.style.backgroundColor = '#e56a2b';
        } else {
          // Inactive chip: darker grey on hover
          chip.style.backgroundColor = '#e0e0e0';
        }
      });
      chip.addEventListener('mouseleave', () => {
        if (chip.classList.contains('active')) {
          chip.style.backgroundColor = '#ff6b35';
          chip.style.color = 'white';
        } else {
          chip.style.backgroundColor = '#f0f0f0';
        }
      });

      // Click handler
      chip.addEventListener('click', () => {
        this.submoltInput.value = sub;
        // Remove active class from all chips, add to clicked one
        suggestionsContainer.querySelectorAll('.suggestion-chip').forEach(c => {
          c.classList.remove('active');
          Object.assign(c.style, {
            backgroundColor: '#f0f0f0',
            color: '#333'
          });
        });
        chip.classList.add('active');
        Object.assign(chip.style, {
          backgroundColor: '#ff6b35',
          color: 'white'
        });
      });

      suggestionsContainer.appendChild(chip);
    });

    // Pre-fill with detected submolt or default to 'general'
    const defaultSubmolt = this.submolt || 'general';
    this.submoltInput.value = defaultSubmolt;

    // Only highlight chip if it matches one of our suggestions
    const activeChip = suggestionsContainer.querySelector(`[data-value="${defaultSubmolt}"]`);
    if (activeChip && ComposeModal.COMMON_SUBMOLTS.includes(defaultSubmolt)) {
      activeChip.classList.add('active');
      Object.assign(activeChip.style, {
        backgroundColor: '#ff6b35',
        color: 'white'
      });
    }

    this.form.appendChild(submoltGroup);

    // Title field
    const titleGroup = this.createFormField('Title', 'text', 'Enter post title...');
    titleGroup.required = true;
    this.titleInput = titleGroup.querySelector('input');
    this.form.appendChild(titleGroup);

    // Content field
    const contentGroup = this.createFormField('Content', 'textarea', 'Write your post content here...');
    contentGroup.required = true;
    this.contentInput = contentGroup.querySelector('textarea');
    this.form.appendChild(contentGroup);

    // URL field (optional)
    const urlGroup = this.createFormField('URL (optional)', 'url', 'https://...');
    this.urlInput = urlGroup.querySelector('input');
    this.form.appendChild(urlGroup);

    // Buttons
    const buttonGroup = document.createElement('div');
    Object.assign(buttonGroup.style, {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      marginTop: '24px'
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Cancel';
    Object.assign(cancelBtn.style, {
      padding: '10px 20px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      backgroundColor: 'white',
      color: '#666',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500'
    });
    cancelBtn.addEventListener('click', () => this.hide());

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.textContent = 'Create Post';
    Object.assign(submitBtn.style, {
      padding: '10px 20px',
      borderRadius: '6px',
      border: 'none',
      backgroundColor: '#ff6b35',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500'
    });

    buttonGroup.appendChild(cancelBtn);
    buttonGroup.appendChild(submitBtn);
    this.form.appendChild(buttonGroup);

    this.modal.appendChild(this.form);

    // Apply form styles
    this.styleForm();
  }

  /**
   * Create a form field group
   * @param {string} label - Field label
   * @param {string} type - Input type (text, textarea, select, url)
   * @param {string} placeholder - Input placeholder
   * @returns {HTMLElement} Form group element
   */
  createFormField(label, type, placeholder = '') {
    const group = document.createElement('div');
    Object.assign(group.style, {
      marginBottom: '16px'
    });

    const labelEl = document.createElement('label');
    labelEl.textContent = label;
    Object.assign(labelEl.style, {
      display: 'block',
      marginBottom: '6px',
      fontSize: '14px',
      fontWeight: '500',
      color: '#333'
    });

    let input;

    if (type === 'textarea') {
      input = document.createElement('textarea');
      Object.assign(input.style, {
        minHeight: '120px',
        resize: 'vertical'
      });
    } else if (type === 'select') {
      input = document.createElement('select');
    } else {
      input = document.createElement('input');
      input.type = type;
    }

    input.placeholder = placeholder;

    Object.assign(input.style, {
      width: '100%',
      padding: '10px 12px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      fontSize: '14px',
      fontFamily: 'inherit',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s'
    });

    input.addEventListener('focus', () => {
      input.style.borderColor = '#ff6b35';
      input.style.outline = 'none';
    });

    input.addEventListener('blur', () => {
      input.style.borderColor = '#ddd';
    });

    group.appendChild(labelEl);
    group.appendChild(input);

    return group;
  }

  /**
   * Add CSS styles to form
   */
  styleForm() {
    // Additional styles are applied inline in createFormField
    // This method is kept for potential future use
  }

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  async handleSubmit(e) {
    e.preventDefault();

    // Get and sanitize form values
    let submolt = this.submoltInput.value.trim();
    const title = this.titleInput.value.trim();
    const content = this.contentInput.value.trim();
    const url = this.urlInput.value.trim() || null;

    // Final submolt cleanup
    submolt = submolt.replace(/[^a-zA-Z0-9_-]/g, '');

    // Validate
    if (!submolt) {
      window.showToast('Please enter a submolt', 'error');
      this.submoltInput.focus();
      return;
    }

    if (!title) {
      window.showToast('Please enter a title', 'error');
      this.titleInput.focus();
      return;
    }

    if (!content) {
      window.showToast('Please enter content', 'error');
      this.contentInput.focus();
      return;
    }

    try {
      // Check auth
      const agent = await window.getCurrentAgent();
      if (!agent) {
        window.showToast('Please log in to create posts', 'error');
        return;
      }

      // Create post
      const result = await window.createPost(submolt, title, content, url);

      // Success
      window.showToast('Post created successfully!', 'success');
      this.hide();

      // Navigate to the new post
      if (result && result.post && result.post.url) {
        // Construct full URL if it's a relative path
        const postUrl = result.post.url.startsWith('http')
          ? result.post.url
          : `https://www.moltbook.com${result.post.url}`;
        window.location.href = postUrl;
      } else {
        // Fallback: reload current page
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }

    } catch (error) {
      console.error('Failed to create post:', error);
      window.showToast(error.message || 'Failed to create post. Please try again.', 'error');
    }
  }
  }

  // Expose to global scope
  window.ComposeModal = ComposeModal;
})();
