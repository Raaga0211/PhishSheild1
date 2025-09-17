async function checkLink(href) {
  try {
    const resp = await fetch('http://localhost:5000/predict_url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: href })
    });
    if (!resp.ok) return null;
    const j = await resp.json();
    return j;
  } catch (e) {
    console.error('CheckLink error:', e);
    return null;
  }
}

function markElement(el, level) {
  el.style.outline = level === 'phish' ? '3px solid red' : '2px solid orange';
}

async function scanAllLinks() {
  const links = Array.from(document.querySelectorAll('a[href]'));
  let foundPhishing = 0;

  for (const a of links) {
    const href = a.href;
    if (!href) continue;

    const res = await checkLink(href);

    if (res && res.prediction === 'phishing') {
      markElement(a, 'phish');
      a.title = 'PhishShield warning: suspected phishing link';
      foundPhishing++;
    }
  }

  alert(`Scan complete: Found ${foundPhishing} phishing links.`);
}

async function scanGmail() {
  try {
    if (!location.hostname.includes('mail.google')) return;

    const bodies = document.querySelectorAll('div.a3s');
    for (const b of bodies) {
      const text = b.innerText || b.textContent || '';
      if (text.length < 20) continue;

      const resp = await fetch('http://localhost:5000/predict_email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: '', body: text })
      });

      if (resp.ok) {
        const j = await resp.json();
        if (j.prediction === 'phishing') {
          const banner = document.createElement('div');
          banner.innerText = '⚠️ PhishShield: This email looks suspicious';
          banner.style.cssText = 'background:#ffdddd;color:#900;padding:8px;margin-bottom:8px;border:1px solid #900';
          b.insertBefore(banner, b.firstChild);
        }
      }
    }
  } catch (e) {
    console.error('scanGmail error:', e);
  }
}

// Make functions globally accessible
window.scanAllLinks = scanAllLinks;
window.scanGmail = scanGmail;

window.addEventListener('hashchange', () => { scanAllLinks(); scanGmail(); });
setInterval(() => { scanGmail(); }, 5000);
