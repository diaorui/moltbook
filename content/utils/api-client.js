/**
 * API client for content scripts
 * Communicates with background service worker
 */

(function() {
  'use strict';

  async function apiCall(endpoint, options = {}) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        type: 'API_CALL',
        endpoint,
        method: options.method,
        data: options.data
      }, (response) => {
        if (response && response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }

  async function createPost(submolt, title, content, url = null) {
    return apiCall('/posts', {
      method: 'POST',
      data: { submolt, title, content, url }
    });
  }

  async function getCurrentAgent() {
    return apiCall('/agents/me');
  }

  function checkAuth() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: 'CHECK_AUTH' }, resolve);
    });
  }

  function saveAPIKey(apiKey) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        type: 'SAVE_API_KEY',
        apiKey
      }, (response) => {
        if (response && response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }

  function getAPIKey() {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        type: 'GET_API_KEY'
      }, (response) => {
        if (response && response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response.apiKey);
        }
      });
    });
  }

  // Expose functions to global scope
  window.apiCall = apiCall;
  window.createPost = createPost;
  window.getCurrentAgent = getCurrentAgent;
  window.checkAuth = checkAuth;
  window.saveAPIKey = saveAPIKey;
  window.getAPIKey = getAPIKey;
})();
