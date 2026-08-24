const https = require('https');

const stores = [
  'simagic.com', 'mozaracing.com', 'trakracer.com', 'advancedsimracing.com',
  'nextlevelracing.com', 'playseat.com', 'gtrsimulator.com', 'raceanytime.com',
  'oobea.com', 'simsupplyco.com', 'rigmetal.com', 'cannonsimracing.com',
  'groovygamegear.com', 'leoxgaming.com', 'simracingplace.com', 'simsportworld.com',
  'minilite.com', 'darthgizmo.com', 'simracing-cockpit.com', 'prosimu.com',
  'vesaro.com', 'cube-controls.com', 'ascherracing.com'
];

function check(store) {
  return new Promise((resolve) => {
    const url = 'https://' + store + '/products.json?limit=250';
    const req = https.get(url, { timeout: 6000, headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode !== 200) { resolve({ store, status: res.statusCode, count: 0 }); res.resume(); return; }
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const j = JSON.parse(d);
          const count = j.products ? j.products.length : 0;
          resolve({ store, status: 200, count });
        } catch(e) { resolve({ store, status: 200, count: 0, error: e.message.slice(0,60) }); }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve({ store, status: 'TIMEOUT', count: 0 }); });
    req.on('error', (e) => resolve({ store, status: 'ERR', count: 0, error: e.message.slice(0,40) }));
  });
}

(async () => {
  const results = [];
  // All in parallel but with shorter timeout
  const batchResults = await Promise.all(stores.map(s => check(s)));
  for (const r of batchResults) {
    results.push(r);
    const tag = r.status === 200 ? 'OK' : r.status;
    const info = r.count > 0 ? `${r.count} products` : (r.error || '');
    console.log(`[${tag}] ${r.store} ${info}`);
  }
  console.log('\n=== Summary ===');
  const working = results.filter(r => r.status === 200 && r.count > 0);
  console.log(`Working stores: ${working.length}/${stores.length}`);
  const totalProducts = working.reduce((sum, r) => sum + r.count, 0);
  console.log(`Total products: ${totalProducts}`);
  working.forEach(r => console.log(`  ${r.store} - ${r.count} products`));
})();
