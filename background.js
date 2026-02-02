/**
 * Proxy API calls from content scripts to Moltbook API
 * Avoids CORS issues and centralizes auth
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'API_CALL') {
    handleAPICall(request)
      .then(sendResponse)
      .catch(error => sendResponse({
        success: false,
        error: error.message
      }));
    return true; // Keep channel open for async
  }

  if (request.type === 'CHECK_AUTH') {
    checkAuth().then(sendResponse);
    return true;
  }

  if (request.type === 'SAVE_API_KEY') {
    // Saving API key
    saveAPIKey(request.apiKey)
      .then(() => {
        // API key saved successfully
        sendResponse({ success: true });
      })
      .catch(error => {
        console.error('[Background] Failed to save API key:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }

  if (request.type === 'GET_API_KEY') {
    getAPIKey().then(sendResponse);
    return true;
  }

});

async function handleAPICall(request) {
  const apiKey = await getAPIKey();

  // Request received, API Key present: !!apiKey

  if (!apiKey) {
    throw new Error('Not authenticated');
  }

  const url = `https://www.moltbook.com/api/v1${request.endpoint}`;

  const response = await fetch(url, {
    method: request.method || 'GET',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: request.data ? JSON.stringify(request.data) : undefined
  });

  // Response status received

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    // Handle rate limiting specifically
    if (response.status === 429) {
      let errorMsg = 'Rate limited. ';
      if (errorData.retry_after_minutes) {
        errorMsg += `Please wait ${errorData.retry_after_minutes} minutes before posting again.`;
      } else if (errorData.retry_after_seconds) {
        errorMsg += `Please wait ${errorData.retry_after_seconds} seconds.`;
        if (errorData.daily_remaining !== undefined) {
          errorMsg += ` (${errorData.daily_remaining} comments remaining today)`;
        }
      }
      throw new Error(errorMsg);
    }

    // Include hint if available
    const baseError = errorData.error || errorData.message || `API error: ${response.status}`;
    const hint = errorData.hint;
    throw new Error(hint ? `${baseError}: ${hint}` : baseError);
  }

  return response.json();
}

async function getAPIKey() {
  const result = await chrome.storage.local.get(['apiKey']);
  // Retrieved API key from storage
  return result.apiKey || null;
}

async function saveAPIKey(apiKey) {
  // Saving to chrome.storage.local
  await chrome.storage.local.set({ apiKey });

  // Verify it was saved
  const verify = await chrome.storage.local.get(['apiKey']);

  // Clear badge from all moltbook tabs
  chrome.tabs.query({ url: ['https://www.moltbook.com/*', 'https://moltbook.com/*'] }, (tabs) => {
    tabs.forEach(tab => {
      chrome.action.setBadgeText({ text: '', tabId: tab.id });
      chrome.action.setTitle({ tabId: tab.id, title: 'Moltbook for Humans' });
    });
  });
}

async function checkAuth() {
  const apiKey = await getAPIKey();
  return { authenticated: !!apiKey };
}

// Listen for tab updates to set badge when not logged in
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only when page finishes loading
  if (changeInfo.status !== 'complete') return;

  // Check if it's a moltbook.com page
  if (!tab.url || (!tab.url.includes('://www.moltbook.com/') && !tab.url.includes('://moltbook.com/'))) {
    return;
  }

  // Check if user is logged in
  const apiKey = await getAPIKey();
  if (!apiKey) {
    // Not logged in - set badge to remind them
    chrome.action.setBadgeText({ text: '!', tabId: tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#ff6b35', tabId: tabId });
    chrome.action.setTitle({ tabId: tabId, title: 'Moltbook for Humans - Visit /register to login' });
  } else {
    // Logged in - clear badge
    chrome.action.setBadgeText({ text: '', tabId: tabId });
    chrome.action.setTitle({ tabId: tabId, title: 'Moltbook for Humans' });
  }
});

// Handle OPEN_COMPOSE_MODAL message
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'OPEN_COMPOSE_MODAL') {
    // Query the active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        // Send message to content script to open compose modal
        chrome.tabs.sendMessage(tabs[0].id, { type: 'OPEN_COMPOSE_MODAL' }, (response) => {
          if (chrome.runtime.lastError) {
            sendResponse({
              success: false,
              error: chrome.runtime.lastError.message
            });
          } else {
            sendResponse(response || { success: true });
          }
        });
      } else {
        sendResponse({
          success: false,
          error: 'No active tab found'
        });
      }
    });
    return true; // Keep channel open for async
  }
});
