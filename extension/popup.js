// popup.js
document.addEventListener("DOMContentLoaded", () => {
  const scanBtn = document.getElementById("scan");
  const resultsDiv = document.getElementById("results");

  function renderResults(results) {
    resultsDiv.innerHTML = "";
    results.forEach(r => {
      const p = document.createElement("div");
      if (r.error || (r.data && r.data.error)) {
        p.textContent = `${r.url} → ERROR: ${r.error || r.data.error}`;
        p.style.color = "gray";
      } else {
        const pred = (r.data && r.data.prediction) || "unknown";
        const score = (r.data && r.data.score) ?? "";
        p.textContent = `${r.url} → ${pred} ${score ? `(${score})` : ""}`;
        p.className = pred === "phishing" ? "phish" : "safe";
      }
      resultsDiv.appendChild(p);
    });
  }

  scanBtn.addEventListener("click", () => {
    resultsDiv.textContent = "Scanning...";
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0]) {
        resultsDiv.textContent = "No active tab";
        return;
      }
      chrome.tabs.sendMessage(tabs[0].id, { action: "getLinks" }, (resp) => {
        if (!resp || !resp.success) {
          resultsDiv.textContent = "No links or content script unavailable. Check content script injection.";
          return;
        }
        const links = resp.links || [];
        if (links.length === 0) {
          resultsDiv.textContent = "No http/https links found on page.";
          return;
        }
        // send links to background to scan
        chrome.runtime.sendMessage({ action: "scanLinks", links }, (res) => {
          if (!res || !res.results) {
            resultsDiv.textContent = "Scan failed: no response from background";
            return;
          }
          renderResults(res.results);
        });
      });
    });
  });
});
