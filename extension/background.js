// background.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "scanLinks") {
    const links = msg.links || [];
    const max = 30; // cap to avoid overloading
    const batch = links.slice(0, max);

    const promises = batch.map(url =>
      fetch("http://127.0.0.1:5000/predict_url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      })
      .then(r => r.json())
      .then(data => ({ url, data }))
      .catch(err => ({ url, error: err.toString() }))
    );

    Promise.all(promises).then(results => sendResponse({ results }));
    return true; // <-- important for async sendResponse
  }
});
