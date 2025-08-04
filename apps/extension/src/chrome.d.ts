declare namespace chrome {
  namespace runtime {
    const onInstalled: {
      addListener(callback: () => void): void;
    };
    
    const onMessage: {
      addListener(callback: (message: any, sender: any, sendResponse: any) => void): void;
    };

    function sendMessage(message: any): void;
  }

  namespace action {
    const onClicked: {
      addListener(callback: (tab: chrome.tabs.Tab) => void): void;
    };
  }

  namespace tabs {
    function sendMessage(tabId: number, message: any, callback?: (response: any) => void): Promise<any>;
    function query(queryInfo: { active?: boolean; currentWindow?: boolean }, callback?: (tabs: chrome.tabs.Tab[]) => void): Promise<chrome.tabs.Tab[]>;
  }

  namespace scripting {
    function executeScript(details: {
      target: { tabId: number };
      func?: () => void;
      files?: string[];
    }): Promise<void>;
  }
} 