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
}

async function checkAuth() {
  const apiKey = await getAPIKey();
  return { authenticated: !!apiKey };
}

// Handle OPEN_COMPOSE_MODAL message
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'OPEN_COMPOSE_MODAL') {
    // Send message back to the sender (content script)
    sendResponse({ success: true });
    return true;
  }
});
