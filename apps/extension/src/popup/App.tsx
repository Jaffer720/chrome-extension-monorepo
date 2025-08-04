import { useState } from "react";

const App = () => {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSummarize = async () => {
    setLoading(true);
    setSummary("");

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('tab', tab)
      if (!tab.id) throw new Error("No active tab");

      // First inject the content script
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      });

      const response = await chrome.tabs.sendMessage(tab.id, { action: "get_page_text" });
      console.log('response', response)
      const pageText = response?.text;

      const apiKey = "AIzaSyCwT2WqrLXYTK8-nJNZTz_CeYbAGbuvoJ8";

      const optimizedPrompt = `Please provide a comprehensive yet concise summary of the following web page content. Focus on:

1. **Main Topic/Subject**: What is this page primarily about?
2. **Key Points**: What are the most important takeaways?
3. **Structure**: How is the information organized?
4. **Actionable Insights**: What should the reader know or do?

Please format your response with clear headings and bullet points where appropriate. Keep it engaging and easy to scan.

Content to summarize:
${pageText}`;

      const summaryResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: optimizedPrompt,
                  },
                ],
              },
            ],
          }),
        }
      );

      const json = await summaryResponse.json();
      console.log('json', json)
      const summary = json?.candidates?.[0]?.content?.parts?.[0]?.text;

      setSummary(summary || "No summary generated.");
    } catch (err) {
      console.error(err);
      setSummary("Failed to generate summary.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 w-96">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-3">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-1">AI Page Summarizer</h1>
        <p className="text-sm text-gray-600">Get instant insights from any webpage</p>
      </div>

      {/* Action Button */}
      <div className="mb-6">
        <button
          onClick={handleSummarize}
          disabled={loading}
          className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-200 transform hover:scale-105 active:scale-95 ${loading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
            }`}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing Page...
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Summarize
            </div>
          )}
        </button>
      </div>

      {/* Summary Display */}
      {summary && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-3">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-white mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-white font-semibold">Page Summary</h3>
            </div>
          </div>
          <div className="p-4 max-h-96 overflow-y-auto">
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {summary}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">Powered by Gemini AI</p>
      </div>
    </div>
  );
};

export default App;
