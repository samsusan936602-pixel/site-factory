#!/usr/bin/env node
async function test() {
  try {
    const resp = await fetch('https://www.harney.com/collections/all');
    const html = await resp.text();
    const links = [...html.matchAll(/href="(\/products\/[^"]+)"/g)].map(m => m[1]);
    const unique = [...new Set(links)];
    console.log('Product links:', links.length);
    console.log('Unique:', unique.length);
    console.log('Sample:', unique.slice(0, 10));
    
    // Try fetching products.json
    const jsonResp = await fetch('https://www.harney.com/products.json?limit=5');
    if (jsonResp.ok) {
      const data = await jsonResp.json();
      console.log('\nProducts.json:', data.products?.length);
      data.products?.forEach(p => console.log('-', p.title));
    }
  } catch (e) {
    console.log('Error:', e.message);
  }
}
test();
