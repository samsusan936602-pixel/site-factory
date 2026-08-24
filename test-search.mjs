async function test() {
  const q = 'vitamins shop';
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;
  try {
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    console.log('Status:', resp.status);
    const html = await resp.text();
    console.log('HTML length:', html.length);
    
    // Check if DDG returned results
    const resultLinks = html.match(/class="result__a"/g);
    console.log('result__a matches:', resultLinks ? resultLinks.length : 0);
    
    // Try alternate regex
    const allLinks = html.match(/href="(https?:\/\/[^"]+)"/g);
    console.log('All http links:', allLinks ? allLinks.length : 0);
    if (allLinks) console.log('Sample:', allLinks.slice(0,3));
    
    // Check if blocked
    if (html.includes('captcha') || html.includes('blocked')) {
      console.log('BLOCKED by DuckDuckGo');
    }
    if (html.length < 500) {
      console.log('Short response, first 500 chars:');
      console.log(html.substring(0, 500));
    }
  } catch(e) { console.log('Error:', e.message); }
}
test();
