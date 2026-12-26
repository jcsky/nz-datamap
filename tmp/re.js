// realestate.co.nz: run in the built-in browser on a www.realestate.co.nz tab. Fills window.__res.
window.__res = { running: true };
(async () => {
  const CUTOFF = new Date('2026-12-23T09:47:22Z');
  const KNOWN = new Set(["re-43192693","re-43192708","re-43192814","re-43192943","re-43193080","re-43193083","re-43193101","re-43193182","re-43193214","re-43193285","re-43193340","re-43193341","re-43193375","re-43193444","re-43193446","re-43193595","re-43193692","re-43193832","re-43194000","re-43194041","re-43194053","re-43194072","re-43194106","re-43194116","re-43194124","re-43194129","re-43194172","re-43194267","re-43194365","re-43194405","re-43194407","re-43194451","re-43194499","re-43194533","re-43194548","re-43194603","re-43194630","re-43194640","re-43194648","re-43194675","re-43195170","re-43195193","re-43195196"]);
  const KEYS = new Set(["10143cranford","101coronation","101kendal","101petrie","10akildare","10flower","10pinedale","10toetoe","1101racecourse","112sherborne","11arussell","11bainton","11ilam","121belizabeth","124scotston","128harker","12solway","130eversleigh","132brookside","137petrie","138shirley","1432manchester","14333lincoln","145perth","146bmaidstone","14gilby","14norah","14oakmill","14williambrittan","156tancred","156waltham","157kendal","157rutland","15jocelyn","161stanmore","165fendalton","166eheihei","168halswell","169southampton","16apimlico","16cadogan","175brougham","176memorial","182idris","18bunyan","19bcumberland","19billhammond","19gresford","19hanrahan","19millstream","19withells","1avienna","1peak","20henleygreen","20woodview","21000colombo","2108colombo","2118bishop","2119canon","211maidstone","214churchill","218cornwall","21arlington","21craven","21delange","21hamill","21seabrooke","22songpa","22vancouver","2311barrington","232aopawa","23bethia","23gregory","241westminster","2503cashel","260milton","261cedgeware","268dfitzgerald","268riverlaw","269southampton","26adalkeith","274sparks","280selwyn","28arosebery","28greendale","28selfe","294caledonian","29bvickerys","29roydvale","2achaucer","2cherryburton","308mainnorth","30mainsouth","312tabart","315sumner","31richmond","31rosebery","320oldredbarn","323cambridge","323ferry","326southey","3294hereford","32peverel","32taiorecresent","33agrange","33cotswold","33grange","34downing","34padstowloop","34skyhawk","35cheyenne","35therese","369southampton","36bevington","37tongariro","38kendal","3aamstel","3allied","3conailus","3elsie","3eminence","3marymere","401selwyn","406wigram","4124milton","41flower","41grimseys","41rahera","422greers","429bower","434madras","44dunstan","45walton","465ruskin","487milton","496king","4adudley","4limbrick","4rosedale","4wiersma","505bmadras","51000colombo","5108colombo","5131merivale","518brittan","51birkdale","51dampier","51peer","51sholtoduncan","526whiteleigh","527harris","52acutts","535aworcester","54bickerton","560matipo","56bmackworth","56katrine","56peer","57bryndwr","57jeffreys","58grimseys","58williamnicholls","5ashbourne","5smartlea","5westcott","60bolliviers","60peer","6108colombo","6140chestereast","61mokihigdns","61rahera","65centennial","68westholme","692peterborough","69dwarrington","6adeepdale","6chawea","6goya","6korokio","6reins","6sequel","71000colombo","7108colombo","716grants","71asapphire","71sarabande","7314worcester","7333lincoln","7506armagh","76brookside","76dking","79akoranga","79sullivan","7amamoor","7horoeka","7konini","80disraeli","81acrofton","828sumner","84tennyson","87farquhars","8abainton","8bbainton","8checketts","90aproctor","926cashmere","94bmaidstone","95arattray","96clyde","96skibbereen","990neville","9arudleigh","9cgambia","9olivine","9piopio","9sandown","a182idris","a46surrey","avonside","burnside","ilam","main","yaldhurst"]);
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

  const strip = (h) => (h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const SEPWC = /(separate|seperate|second|2nd|extra|additional|guest|downstairs|upstairs|two|2)\s+(toilets?|wcs?|w\.c\.?)|toilets?\s*(x|×)\s*2|powder room/i;
  const api = 'https://platform.realestate.co.nz/search/v1/listings?filter%5Bcategory%5D%5B%5D=res_rent&filter%5Bdistrict%5D%5B%5D=282&filter%5BbedroomsMin%5D=3&page%5Blimit%5D=100&page%5Boffset%5D=';
  const out = [], skipped = []; let total = 0, read = 0, stopReason = 'done';
  try {
    for (let off = 0; off < 2000; off += 100) {
      const j = await (await fetch(api + off)).json();
      total = j.meta.totalResults;
      const offices = Object.fromEntries((j.included || []).filter(x => x.type === 'office').map(x => [x.id, x.attributes.name]));
      for (const d of j.data) {
        read++;
        const a = d.attributes, id = 're-' + d.id;
        if (KNOWN.has(id) || new Date(a['published-date']) < CUTOFF) continue;
        const body = strip(a.description);
        const baths = a['bathroom-count'] || a['bathrooms-total-count'] || 0, wc = a['bathroom-wc-count'] || 0;
        const sepWc = wc > 0 || SEPWC.test(body);
        if ((a['bedroom-count'] || 0) < 3 || (baths < 2 && !sepWc) || (parseInt(((a['price-display'] || '').match(/\$([\d,]+)/) || [0, '0'])[1].replace(/,/g, '')) > 750)) { skipped.push(id); continue; }
        const ad = a.address || {}, ph = a.photos?.[0];
        const k = akey(ad['full-address']);
        if (k && KEYS.has(k)) { dups[id] = [k, (a['website-full-url'] || '').replace('https://www.realestate.co.nz/', '')]; continue; }
        out.push({ src: 'realestate.co.nz', id, url: a['website-full-url'], listedAt: a['published-date'],
          address: ad['full-address']?.replace(/, (Canterbury|Auckland)$/, ''), suburb: ad.suburb, lat: parseFloat(ad.latitude), lng: parseFloat(ad.longitude),
          price: a['price-display'], available: a['available-from-date'], bed: a['bedroom-count'], bath: baths, sepWc,
          type: a['listing-sub-type'], agency: (d.relationships?.offices?.data || []).map(o => offices[o.id]).filter(Boolean).join('、') || '私人刊登',
          photo: ph ? 'https://mediaserver.realestate.co.nz' + ph['base-url'] + '.crop.400x300.jpg' : null,
          extra: [a['parking-garage-count'] && ('車庫' + a['parking-garage-count']), a['study-count'] && ('書房' + a['study-count'])].filter(Boolean).join('、'),
          _ph: (a.photos || []).slice(0, 20).map(p => p['base-url']), _txt: body, zone: (a.schools || []).filter(s => s['in-zone']).map(s => s['organization-name']).slice(0, 6), ...classify(body) });
      }
      if (off + 100 >= total) break;
    }
  } catch (e) { stopReason = 'error: ' + e.message; }
  window.__res = { dups, src: 'realestate.co.nz', total, read, stopReason, count: out.length, skippedIds: skipped, items: out };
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

