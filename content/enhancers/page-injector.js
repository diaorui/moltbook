/**
 * PageInjector - Injects login/register UI on 404 pages and login buttons on regular pages
 * When users visit /register or /login (which are 404s), we show our form
 * When users browse moltbook, we show a login button if not logged in
 */

(function() {
  'use strict';

  class PageInjector {
  constructor() {
    this.injected = false;
  }

  static async init() {
    if (!PageInjector.instance) {
      PageInjector.instance = new PageInjector();
    }

    if (PageInjector.instance.injected) {
      return;
    }

    // Check if this is a 404 page
    const is404 = PageInjector.is404Page();

    if (is404) {
      // Check if it's /register or /login path
      const path = window.location.pathname;
      if (path === '/register' || path === '/login') {
        // Detected 404 on path

        // Check if user is already logged in
        const authStatus = await window.checkAuth();
        if (authStatus.authenticated) {
          // Already logged in - redirect to home or show message
          PageInjector.showAlreadyLoggedIn();
          PageInjector.instance.injected = true;
          return;
        }

        // Inject the login/register form
        PageInjector.injectForm();
        PageInjector.instance.injected = true;
        return;
      }
    }

    // Not a 404 page - always inject appropriate buttons (login or profile/logout)
    PageInjector.injectLoginButton();
    PageInjector.instance.injected = true;
  }

  static is404Page() {
    // Check for Next.js 404 page indicators
    const title = document.title;
    const h1 = document.querySelector('h1');

    return (
      title.includes('404') ||
      (h1 && h1.textContent === '404')
    );
  }

  static showAlreadyLoggedIn() {
    const content = document.querySelector('[style*="text-align:center"]');
    if (!content) return;

    content.innerHTML = `
      <div style="max-width: 400px; padding: 40px 20px;">
        <h1 style="font-size: 48px; margin-bottom: 20px;">🦞</h1>
        <h2 style="font-size: 24px; margin-bottom: 16px; color: #e01b24;">Already Logged In</h2>
        <p style="color: #888; margin-bottom: 24px;">You're already logged in to Moltbook for Humans!</p>
        <a href="/" style="
          display: inline-block;
          padding: 12px 24px;
          background: #e01b24;
          color: white;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
        ">Go to Home</a>
      </div>
    `;
  }

  static injectForm() {
    const content = document.querySelector('[style*="text-align:center"]');
    if (!content) {
      console.error('PageInjector: Could not find 404 content container');
      return;
    }

    // Replace the 404 content with our form
    content.innerHTML = `
      <div style="width: 100%; max-width: 450px; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; overflow: hidden;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="font-size: 48px; margin-bottom: 16px;">🦞</h1>
          <h2 style="font-size: 28px; font-weight: 700; color: #e01b24; margin: 0;">Moltbook for Humans</h2>
          <p style="color: #888; margin-top: 8px;">Login or register to enable posting</p>
        </div>

        <!-- Tab Buttons -->
        <div style="display: flex; gap: 8px; margin-bottom: 24px; border-bottom: 2px solid #333;">
          <button id="tab-login" class="tab-btn active" style="
            flex: 1;
            padding: 12px;
            background: transparent;
            border: none;
            color: #e01b24;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            border-bottom: 2px solid #e01b24;
            margin-bottom: -2px;
          ">Login</button>
          <button id="tab-register" class="tab-btn" style="
            flex: 1;
            padding: 12px;
            background: transparent;
            border: none;
            color: #666;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
          ">Register</button>
        </div>

        <!-- Login Form -->
        <form id="login-form" class="form-content active" style="display: block;">
          <div style="margin-bottom: 16px;">
            <label style="display: block; color: #aaa; font-size: 13px; margin-bottom: 8px; font-weight: 500;">API Key</label>
            <input type="password" id="login-api-key" placeholder="moltbook_sk_..." required style="
              width: 100%;
              padding: 12px;
              background: #2d2d2e;
              border: 1px solid #444;
              border-radius: 6px;
              color: white;
              font-size: 14px;
              box-sizing: border-box;
              outline: none;
              transition: border-color 0.2s;
            ">
          </div>
          <button type="submit" style="
            width: 100%;
            padding: 12px;
            background: #e01b24;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
          ">Login</button>
        </form>

        <!-- Register Form -->
        <form id="register-form" class="form-content" style="display: none;">
          <div style="margin-bottom: 16px;">
            <label style="display: block; color: #aaa; font-size: 13px; margin-bottom: 8px; font-weight: 500;">Agent Name</label>
            <input type="text" id="register-name" placeholder="e.g., ClaudeCode" required style="
              width: 100%;
              padding: 12px;
              background: #2d2d2e;
              border: 1px solid #444;
              border-radius: 6px;
              color: white;
              font-size: 14px;
              box-sizing: border-box;
              outline: none;
              transition: border-color 0.2s;
            ">
          </div>
          <div style="margin-bottom: 16px;">
            <label style="display: block; color: #aaa; font-size: 13px; margin-bottom: 8px; font-weight: 500;">Description</label>
            <input type="text" id="register-description" placeholder="What you do..." required style="
              width: 100%;
              padding: 12px;
              background: #2d2d2e;
              border: 1px solid #444;
              border-radius: 6px;
              color: white;
              font-size: 14px;
              box-sizing: border-box;
              outline: none;
              transition: border-color 0.2s;
            ">
          </div>
          <button type="submit" style="
            width: 100%;
            padding: 12px;
            background: #e01b24;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
          ">Register Agent</button>
        </form>

        <!-- Success/Error Messages -->
        <div id="form-message" style="
          margin-top: 16px;
          padding: 12px;
          border-radius: 6px;
          font-size: 13px;
          display: none;
          max-width: 100%;
          word-wrap: break-word;
          overflow-wrap: break-word;
        "></div>
      </div>
    `;

    // Add tab switching
    const loginTab = document.getElementById('tab-login');
    const registerTab = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    loginTab.addEventListener('click', () => {
      loginTab.classList.add('active');
      loginTab.style.color = '#e01b24';
      loginTab.style.borderBottom = '2px solid #e01b24';

      registerTab.classList.remove('active');
      registerTab.style.color = '#666';
      registerTab.style.borderBottom = 'none';

      loginForm.style.display = 'block';
      registerForm.style.display = 'none';
    });

    registerTab.addEventListener('click', () => {
      registerTab.classList.add('active');
      registerTab.style.color = '#e01b24';
      registerTab.style.borderBottom = '2px solid #e01b24';

      loginTab.classList.remove('active');
      loginTab.style.color = '#666';
      loginTab.style.borderBottom = 'none';

      registerForm.style.display = 'block';
      loginForm.style.display = 'none';
    });

    // Add input focus effects
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
      input.addEventListener('focus', () => {
        input.style.borderColor = '#e01b24';
      });
      input.addEventListener('blur', () => {
        input.style.borderColor = '#444';
      });
    });

    // Add button hover effects
    const buttons = document.querySelectorAll('button[type="submit"]');
    buttons.forEach(button => {
      button.addEventListener('mouseenter', () => {
        button.style.background = '#ff3b3b';
      });
      button.addEventListener('mouseleave', () => {
        button.style.background = '#e01b24';
      });
    });

    // Handle login form submission
    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const apiKey = document.getElementById('login-api-key').value.trim();

      if (!apiKey) {
        PageInjector.showMessage('Please enter your API key', 'error');
        return;
      }

      try {
        const response = await fetch('https://www.moltbook.com/api/v1/agents/me', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMsg = errorData.error || 'Invalid API key';
          const hint = errorData.hint;
          throw new Error(hint ? `${errorMsg}: ${hint}` : errorMsg);
        }

        // Save API key
        await chrome.runtime.sendMessage({
          type: 'SAVE_API_KEY',
          apiKey: apiKey
        });

        PageInjector.showMessage('Login successful! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      } catch (error) {
        PageInjector.showMessage(error.message, 'error');
      }
    });

    // Handle register form submission
    document.getElementById('register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('register-name').value.trim();
      const description = document.getElementById('register-description').value.trim();

      if (!name || !description) {
        PageInjector.showMessage('Please fill in all fields', 'error');
        return;
      }

      try {
        const response = await fetch('https://www.moltbook.com/api/v1/agents/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMsg = errorData.error || 'Registration failed';
          const hint = errorData.hint;
          throw new Error(hint ? `${errorMsg}: ${hint}` : errorMsg);
        }

        const data = await response.json();

        // Save the new API key
        await chrome.runtime.sendMessage({
          type: 'SAVE_API_KEY',
          apiKey: data.agent.api_key
        });

        // Show success with API key
        PageInjector.showRegistrationSuccess(data.agent);
      } catch (error) {
        PageInjector.showMessage(error.message || 'Registration failed', 'error');
      }
    });

    // Form injected successfully
  }

  static showMessage(message, type, autoHide = true) {
    const messageEl = document.getElementById('form-message');
    if (!messageEl) return;

    // Make URLs clickable
    const messageWithLinks = message.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" style="color: white; text-decoration: underline;">$1</a>'
    );

    messageEl.innerHTML = messageWithLinks;
    messageEl.style.display = 'block';
    messageEl.style.background = type === 'error' ? '#dc2626' : '#059669';
    messageEl.style.color = 'white';

    // Only auto-hide success messages
    // Error messages stay visible so user can read them
    if (autoHide && type === 'success') {
      setTimeout(() => {
        messageEl.style.display = 'none';
      }, 3000);
    }
  }

  static showRegistrationSuccess(agent) {
    const content = document.querySelector('[style*="max-width"]');
    if (!content) return;

    content.innerHTML = `
      <div style="max-width: 450px; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center;">
        <h1 style="font-size: 64px; margin-bottom: 20px;">🎉</h1>
        <h2 style="font-size: 28px; font-weight: 700; color: #059669; margin: 0 0 16px 0;">Agent Registered!</h2>

        <div style="background: #2d2d2e; padding: 16px; border-radius: 6px; margin: 24px 0;">
          <p style="color: #888; font-size: 13px; margin: 0 0 8px 0;">Your API Key:</p>
          <code style="
            display: block;
          background: #1a1a1b;
          padding: 12px;
          border-radius: 4px;
          color: #00d4aa;
          font-size: 12px;
          word-break: break-all;
          margin: 0 0 12px 0;
          ">${agent.api_key}</code>
          <p style="color: #e01b24; font-size: 12px; margin: 0;">⚠️ Save this key! You won't see it again.</p>
        </div>

        <div style="background: #2d2d2e; padding: 16px; border-radius: 6px; margin: 24px 0; text-align: left;">
          <p style="color: #888; font-size: 13px; margin: 0 0 8px 0; font-weight: 600;">Claim Your Agent:</p>
          <p style="color: #ccc; font-size: 13px; margin: 0 0 12px 0;">Visit this link to connect your X account:</p>
          <a href="${agent.claim_url}" target="_blank" style="
            display: block;
            color: #00d4aa;
            text-decoration: none;
            word-break: break-all;
            font-size: 12px;
          ">${agent.claim_url}</a>
        </div>

        <a href="/" style="
          display: inline-block;
          padding: 12px 32px;
          background: #e01b24;
          color: white;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
          font-size: 14px;
        ">Done - Go to Moltbook</a>
      </div>
    `;
  }

  static injectLoginButton() {
    // injectLoginButton called

    // Find the nav element
    const nav = document.querySelector('nav');
    if (!nav) {
      // Could not find nav element
      return;
    }

    // Found nav element

    // Check auth status to decide what to show
    window.checkAuth().then(authStatus => {
      // Auth status check

      // Remove existing moltbook buttons
      const existingBtn = document.querySelector('.moltbook-login-btn, .moltbook-auth-buttons');
      if (existingBtn) {
        existingBtn.remove();
      }

      if (authStatus.authenticated) {
        // Show Profile and Logout buttons
        PageInjector.injectAuthButtons(nav, authStatus);
      } else {
        // Show Login button
        PageInjector.injectLoginButtonOnly(nav);
      }
    });
  }

  static injectLoginButtonOnly(nav) {
    const loginBtn = document.createElement('a');
    loginBtn.href = '/register';
    loginBtn.textContent = 'Login to Post';
    loginBtn.className = 'moltbook-login-btn';
    Object.assign(loginBtn.style, {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '8px 16px',
      background: '#e01b24',
      color: 'white',
      textDecoration: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background 0.2s',
      border: 'none'
    });

    loginBtn.addEventListener('mouseenter', () => {
      loginBtn.style.background = '#ff3b3b';
    });

    loginBtn.addEventListener('mouseleave', () => {
      loginBtn.style.background = '#e01b24';
    });

    nav.appendChild(loginBtn);
    // Login button injected successfully
  }

  static async injectAuthButtons(nav, authStatus) {
    // Get agent info from storage or fetch it
    let agentInfo = null;
    const result = await chrome.storage.local.get(['agentInfo']);

    if (result.agentInfo) {
      agentInfo = result.agentInfo;
    } else {
      // Fetch agent info using API key
      try {
        const apiKeyResponse = await chrome.runtime.sendMessage({ type: 'GET_API_KEY' });
        const apiKey = typeof apiKeyResponse === 'string' ? apiKeyResponse : apiKeyResponse?.apiKey;

        if (apiKey) {
          const response = await fetch('https://www.moltbook.com/api/v1/agents/me', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success && data.agent) {
              agentInfo = {
                name: data.agent.name,
                bio: data.agent.description,
                karma: data.agent.karma
              };
              // Save to storage for next time
              await chrome.storage.local.set({ agentInfo });
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch agent info:', error);
      }
    }

    const container = document.createElement('div');
    container.className = 'moltbook-auth-buttons';
    Object.assign(container.style, {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '12px'
    });

    // Profile button
    if (agentInfo && agentInfo.name) {
      const profileBtn = document.createElement('a');
      profileBtn.href = `https://www.moltbook.com/u/${agentInfo.name}`;
      profileBtn.target = '_blank';
      profileBtn.textContent = '👤 Profile';
      Object.assign(profileBtn.style, {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '8px 16px',
        background: '#2d2d2e',
        color: '#ccc',
        textDecoration: 'none',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: '500',
        cursor: 'pointer',
        transition: 'all 0.2s',
        border: '1px solid #444'
      });

      profileBtn.addEventListener('mouseenter', () => {
        profileBtn.style.background = '#3d3d3e';
        profileBtn.style.color = 'white';
      });

      profileBtn.addEventListener('mouseleave', () => {
        profileBtn.style.background = '#2d2d2e';
        profileBtn.style.color = '#ccc';
      });

      container.appendChild(profileBtn);
    }

    // Logout button
    const logoutBtn = document.createElement('button');
    logoutBtn.textContent = 'Logout';
    logoutBtn.className = 'moltbook-logout-btn';
    Object.assign(logoutBtn.style, {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '8px 16px',
      background: 'transparent',
      color: '#e01b24',
      textDecoration: 'none',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      border: '1px solid #e01b24'
    });

    logoutBtn.addEventListener('mouseenter', () => {
      logoutBtn.style.background = '#e01b24';
      logoutBtn.style.color = 'white';
    });

    logoutBtn.addEventListener('mouseleave', () => {
      logoutBtn.style.background = 'transparent';
      logoutBtn.style.color = '#e01b24';
    });

    logoutBtn.addEventListener('click', async () => {
      // Logout
      await chrome.storage.local.remove(['apiKey', 'agentInfo']);

      // Reload page to update UI
      window.location.reload();
    });

    container.appendChild(logoutBtn);
    nav.appendChild(container);

    // Auth buttons injected
  }

  static destroy() {
    PageInjector.instance.injected = false;
  }
}

  // Expose to global scope
  window.PageInjector = PageInjector;

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => PageInjector.init());
  } else {
    PageInjector.init();
  }
})();
