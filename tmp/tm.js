// Trade Me: run in the built-in browser on a www.trademe.co.nz tab. Fills window.__res.
// Trade Me answers 406 when hit too fast, so pages and listings are fetched one by one with a pause.
window.__res = { running: true };
(async () => {
  const CUTOFF = new Date('2026-12-15T09:00:00Z');
  const KNOWN = new Set(["tm-6284140355","tm-6284202515","tm-6284217970","tm-6284219793","tm-6284225392","tm-6284281380","tm-6284333196","tm-6284434674","tm-6284440171","tm-6284472568","tm-6284473362","tm-6284496597","tm-6284550959","tm-6284625746","tm-6284672865"]);
  const KEYS = new Set(["10143cranford","101coronation","101kendal","101petrie","10akildare","10flower","10pinedale","10toetoe","1101racecourse","11arussell","11bainton","11ilam","121belizabeth","128harker","12solway","130eversleigh","132brookside","137petrie","1432manchester","14333lincoln","145perth","146bmaidstone","14gilby","14norah","14oakmill","14williambrittan","157kendal","157rutland","15jocelyn","166eheihei","168halswell","169southampton","16apimlico","175brougham","176memorial","182idris","18bunyan","19bcumberland","19billhammond","19gresford","19hanrahan","19millstream","1avienna","1peak","20henleygreen","21000colombo","2108colombo","2118bishop","2119canon","211maidstone","214churchill","218cornwall","21arlington","21craven","21delange","21hamill","21seabrooke","22songpa","22vancouver","2311barrington","232aopawa","23bethia","23gregory","241westminster","2503cashel","260milton","261cedgeware","268dfitzgerald","268riverlaw","269southampton","26adalkeith","274sparks","280selwyn","28arosebery","28selfe","294caledonian","29bvickerys","29roydvale","2achaucer","2cherryburton","308mainnorth","30mainsouth","312tabart","315sumner","31richmond","31rosebery","320oldredbarn","323cambridge","326southey","3294hereford","32peverel","32taiorecresent","33agrange","33cotswold","33grange","34downing","34padstowloop","34skyhawk","35cheyenne","35therese","369southampton","36bevington","37tongariro","3aamstel","3allied","3conailus","3elsie","3eminence","3marymere","401selwyn","406wigram","4124milton","41grimseys","41rahera","429bower","434madras","45walton","465ruskin","487milton","4adudley","4rosedale","4wiersma","505bmadras","51000colombo","5108colombo","518brittan","51birkdale","51peer","51sholtoduncan","526whiteleigh","527harris","52acutts","535aworcester","560matipo","56bmackworth","56katrine","56peer","57bryndwr","57jeffreys","58grimseys","58williamnicholls","5ashbourne","5smartlea","5westcott","60bolliviers","60peer","6140chestereast","65centennial","68westholme","692peterborough","69dwarrington","6adeepdale","6chawea","6goya","6korokio","6reins","6sequel","71000colombo","7108colombo","716grants","71asapphire","71sarabande","7314worcester","7333lincoln","7506armagh","76brookside","76dking","79akoranga","79sullivan","7amamoor","7horoeka","7konini","80disraeli","81acrofton","828sumner","84tennyson","87farquhars","8abainton","8bbainton","8checketts","90aproctor","926cashmere","94bmaidstone","95arattray","96clyde","96skibbereen","990neville","9arudleigh","9cgambia","9olivine","9piopio","9sandown","a182idris","a46surrey","main"]);
  const akey = (a) => (a || '').toLowerCase().split(',')[0].replace(/\b(street|st|road|rd|avenue|ave|av|drive|dr|place|pl|crescent|cres|terrace|tce|lane|ln|grove|way|close)\b/g, '').replace(/[^a-z0-9]/g, '');
  const dups = {};
  // Shared: read the listing text and pull out the checks, so only short fields leave the browser.
  const classify = (t) => {
    const s = t.replace(/\r/g, '');
    const L = s.toLowerCase();
    const has = (re) => re.test(L);
    const glazing = has(/single[- ]glaz/) && !has(/double[- ]glaz/) ? '單層' : has(/double[- ]?glaz|thermal glaz|triple[- ]glaz/) ? (has(/partial(ly)? double|some double|double glazed (in )?(the )?(lounge|living|bedroom)/) ? '部分雙層' : '有') : null;
    const H = [[/heat[- ]?pumps?|air ?con|split system/, "熱泵"], [/log ?burner|wood ?burner|woodburner|fire ?place|open fire/, '燒柴壁爐'], [/pellet/, '顆粒爐'], [/gas (fire|heater|heating)/, '瓦斯暖爐'], [/ducted|central heating|whole[- ]home heating/, '中央/管道暖氣'], [/under ?floor heating|underfloor/, '地暖'], [/panel heaters?|night store|oil heater|electric heater/, '電暖器'], [/\bhrv\b|\bdvs\b|ventilation system|smart vent|moisture ?master/, '通風系統']];
    const heating = H.filter(([re]) => has(re)).map(([, n]) => n);
    const furnished = has(/unfurnished|not furnished/) ? '不附' : has(/partly furnished|partially furnished|part furnished|semi[- ]furnished/) ? '部分' : has(/fully furnished|\bfurnished\b|furniture (is )?(included|provided)/) ? '附傢俱' : null;
    const garden = has(/fully fenced|fenced (back|rear|front)?\s*(yard|garden|section|lawn)/) ? '有（圍籬）' : has(/garden|back ?yard|front ?yard|\byard\b|lawn|courtyard|outdoor (area|space|living)|section/) ? '有' : null;
    const insul = has(/healthy homes? (standard|compliant|compliance)|meets? (the )?healthy homes/) ? '符合 Healthy Homes' : has(/insulat/) ? '提到隔熱' : null;
    const snip = s.split(/(?<=[.!?])\s+|\n+/).filter(x => /glaz|heat|burner|fire|furnish|garden|yard|lawn|toilet|\bwc\b/i.test(x)).map(x => x.trim()).join(' / ').slice(0, 280);
    return { glazing, heating, furnished, garden, insul, snip };
  };

  // Worker timer: a hidden browser pane throttles page timers to about one a minute.
  const _w = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(0),e.data)'], { type: 'text/javascript' })));
  const sleep = (ms) => new Promise(r => { _w.onmessage = () => r(); _w.postMessage(ms); });
  const base = '/a/property/residential/rent/canterbury/christchurch-city?bedrooms_min=3&sort_order=expirydesc';
  const get = async (p) => { for (let k = 0; k < 3; k++) { const r = await fetch(p); if (r.ok) return r.text(); if (r.status !== 406 && r.status !== 429) return null; await sleep(30000); } throw new Error('blocked 406'); };
  const state = (html) => { const m = html && html.match(/<script id="frend-state"[^>]*>([\s\S]*?)<\/script>/); return m ? JSON.parse(m[1]).NGRX_STATE : null; };
  const SEPWC = /(separate|seperate|second|2nd|extra|additional|guest|downstairs|upstairs|two|2)\s+(toilets?|wcs?|w\.c\.?)|toilets?\s*(x|×)\s*2|powder room/i;
  const out = [], skipped = []; let pagesRead = 0, stopReason = 'maxPages', oldStreak = 0;
  try {
    for (let page = 1; page <= 30; page++) {
      const html = await get(base + '&page=' + page); pagesRead++;
      const links = [...new Map([...(html || '').matchAll(/href="(\/a\/property\/residential\/rent\/[^"?]*\/listing\/(\d{9,11}))/g)].map(m => [m[2], m[1]])).entries()];
      if (!links.length) { stopReason = 'noMoreResults'; break; }
      let fresh = 0;
      for (const [id, path] of links) {
        if (KNOWN.has('tm-' + id)) continue;
        await sleep(900);
        const it = state(await get(path))?.listing?.cachedDetails?.entities?.[id]?.item;
        if (!it) continue;
        const listedAt = String(it.startDate).replace('__date__:', '');
        if (new Date(listedAt) < CUTOFF) continue;
        fresh++;
        const at = Object.fromEntries((it.attributes || []).map(a => [a.name, a.value]));
        const body = it.body || '';
        const baths = parseInt(at.bathrooms) || 0, sepWc = SEPWC.test(body);
        if (parseInt(at.bedrooms) < 3 || (baths < 2 && !sepWc) || (parseInt(((it.priceDisplay || '').match(/\$([\d,]+)/) || [0, '0'])[1].replace(/,/g, '')) > 750)) { skipped.push('tm-' + id); continue; }
        const k = akey(at.location);
        if (k && KEYS.has(k)) { dups['tm-' + id] = [k, path.replace('/a/property/residential/rent/canterbury/christchurch-city/', '')]; continue; }
        const c = classify(body + ' ' + (at.furnishings || ''));
        out.push({ src: 'Trade Me', id: 'tm-' + id, url: 'https://www.trademe.co.nz/a' + it.canonicalPath, listedAt,
          address: at.location?.replace(/, (Canterbury|Auckland)$/, ''), suburb: at.suburb, lat: it.geographicLocation?.latitude, lng: it.geographicLocation?.longitude,
          price: it.priceDisplay, available: at.available, bed: parseInt(at.bedrooms), bath: baths, sepWc,
          type: at.property_type, agency: it.agency?.name || '私人刊登', photo: it.photos?.[0]?.value?.medium || null,
          extra: [at.studies && ('書房' + at.studies), at.garage_parking && ('車庫' + at.garage_parking), at.pets_ok && ('寵物:' + at.pets_ok), at.maximum_tenants && ('最多' + at.maximum_tenants + '人')].filter(Boolean).join('、'),
          furnAttr: at.furnishings || null, _ph: (it.photos || []).slice(0, 20).map(p => p.value?.plus || p.value?.medium), _txt: body, ...c });
      }
      if (fresh === 0) oldStreak++; else oldStreak = 0;
      if (oldStreak >= 2) { stopReason = 'olderThanCutoff'; break; }
      await sleep(1500);
    }
  } catch (e) { stopReason = 'error: ' + e.message; }
  window.__res = { dups, src: 'Trade Me', pagesRead, stopReason, count: out.length, skippedIds: skipped, items: out };
})();
// Read back in chunks: window.__compact(0, 30)
window.__compact = (from, to) => JSON.stringify((window.__res.items || []).slice(from, to).map(x => { const o = { ...x }; delete o.src; delete o.suburb; delete o._ph; delete o._txt;
  o.url = o.url.replace('https://www.realestate.co.nz/', '').replace('https://www.trademe.co.nz/a/property/residential/rent/canterbury/christchurch-city/', '');
  o.photo = o.photo && o.photo.replace('https://mediaserver.realestate.co.nz/listings/', '').replace('https://trademe.tmcdn.co.nz/photoserver/med/', '').replace('.crop.400x300.jpg', '').replace(/\.jpg$/, '');
  o.snip = (o.snip || '').slice(0, 90); o.address = (o.address || '').replace(/, (Christchurch City|Auckland City|North Shore City|Waitakere City|Manukau City)$/, '').replace(/ ,/g, ',');
  o.agency = (o.agency || '').replace(/,? \(Licensed: REAA 2008\)/g, '').replace(/ Ltd/g, '');
  if (o.zone) o.zone = o.zone.filter(z => !/High|College|Year 9|Year 11|Intermediate/.test(z)).slice(0, 3);
  if (o.lat) { o.lat = +(+o.lat).toFixed(5); o.lng = +(+o.lng).toFixed(5); }
  for (const k in o) if (o[k] === null || o[k] === '' || (Array.isArray(o[k]) && !o[k].length)) delete o[k];
  o.listedAt = (o.listedAt || '').slice(0, 16); return o; })).replace(/"(\w+)":/g, '$1:');
'started'

