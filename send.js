// Sends a homework's answers to the teacher's Google Sheet. Used by every homework page.
// Returns 'sent' or 'preview'; throws if the answers did not arrive.
window.sendAnswers = async function (homework, name, answers) {
  const url = window.ANSWERS_URL;
  if (!url) return 'preview';
  // One id per device, homework and name: sending again updates the same row, and siblings sharing a phone get their own.
  const key = 'answers-id-' + homework + '-' + name.toLowerCase();
  let id;
  try { id = localStorage.getItem(key); } catch {}
  if (!id) {
    id = 'a' + Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('').slice(1);
    try { localStorage.setItem(key, id); } catch {}
  }
  // A leading apostrophe keeps Sheets from turning answers such as "10-15" into dates. It isn't shown in the cell.
  answers = answers.map(([title, value]) => [title, /^\s*\d/.test(value) ? "'" + value.trim() : value]);
  // A plain-text body avoids a CORS preflight, which Apps Script does not answer.
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 25000);
  try {
    const r = await fetch(url, { method: 'POST', body: JSON.stringify({ homework, id, name, answers }), signal: stop.signal });
    const result = await r.json();
    if (!result.ok) throw new Error(result.error || 'not saved');
    return 'sent';
  } finally { clearTimeout(timer); }
};
