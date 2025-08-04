chrome.runtime.onInstalled.addListener(() => {
    console.log("AI Page Summary Extension Installed");
  });
  
  // Optional: For debugging incoming messages
  chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
    console.log("Background received:", message);
  });
  