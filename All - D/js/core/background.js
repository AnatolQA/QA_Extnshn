chrome.runtime.onInstalled.addListener(() => {
  console.log('Extension installed securely');
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      console.warn('Extension attempted to access restricted page:', tab.url);
    }
  }
});

const rateLimits = new Map();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!sender.tab || !sender.tab.id) {
    console.warn('Invalid message sender');
    return false;
  }
  
  const action = request.action || 'unknown';
  const now = Date.now();
  const key = `${sender.tab.id}-${action}`;
  
  if (!rateLimits.has(key)) {
    rateLimits.set(key, []);
  }
  
  const timestamps = rateLimits.get(key);
  const validTimestamps = timestamps.filter(t => now - t < 60000);
  
  if (validTimestamps.length >= 10) {
    console.warn('Rate limit exceeded for action:', action);
    sendResponse({ error: 'Rate limit exceeded' });
    return false;
  }
  
  validTimestamps.push(now);
  rateLimits.set(key, validTimestamps);
  
  return true;
});

setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of rateLimits.entries()) {
    const validTimestamps = timestamps.filter(t => now - t < 60000);
    if (validTimestamps.length === 0) {
      rateLimits.delete(key);
    } else {
      rateLimits.set(key, validTimestamps);
    }
  }
}, 60000);