chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === "get_page_text") {
      const text = document.body?.innerText || "";
      sendResponse({ text });
    }
    return true; // Keep message channel open for async
  });
  
  console.log("Content script loaded");
  