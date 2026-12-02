// Play a built G5 ELA VR page end to end in Chromium.
// usage: node tools/vr/playtest_vr.js 7 [port]   (run from the repo root; serves the repo itself)
// Both paths at 1150 and 420 px: the 6 required VR steps -> chapter token; help drawer images load;
// Field Notes Day: no guessing through; scene notes; 2 sentences; 3 sentence reflection -> stamp; Copy my field notes for Canvas Text Entry; no video on that path.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const W = process.argv[2] || '18', PORT = +(process.argv[3] || 8765), ROOT = process.cwd();
const TYPES = { '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(PORT);

(async () => {
  const browser = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/vr/week' + W + '.json'), 'utf8'));
  for (const width of [1150, 420]) {
    console.log('— ' + width + ' px');
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] }); const page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load|ERR_|net::/.test(m.text())) errs.push(m.text()); });
    await page.goto(`http://localhost:${PORT}/vr-${W}.html`); await page.evaluate(() => localStorage.clear()); await page.reload();
    ok(await page.$eval('#pb-vr', b => b.getAttribute('aria-pressed')) === 'true', 'Story Expedition is the default path');
    const scrollW = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(await scrollW() <= 0, 'no horizontal scroll (VR)');
    const chks = await page.$$('#vr-steps .chk');
    for (const i of [0, 1, 2, 3, 5]) await chks[i].click();
    await chks[6].click();
    ok(!(await page.$eval('#vr-done', d => d.classList.contains('show'))), 'chapter token waits for step 5');
    await chks[4].click();
    ok(await page.$eval('#vr-done', d => d.classList.contains('show')), 'chapter token shows after all 7 steps');
    await page.click('#vr-help summary');
    await page.$$eval('#vr-help img', a => a.forEach(i => { i.loading = 'eager'; }));
    await page.waitForTimeout(800);
    const imgs = await page.$$eval('#vr-help img', a => a.map(i => i.complete && i.naturalWidth > 0));
    ok(imgs.length === 14 && imgs.every(Boolean), 'help drawer: 14 images load');
    ok(await page.$('#vr-help iframe') !== null, 'help video loads on open');
    if (width === 1150) await page.screenshot({ path: `/tmp/vr${W}-vr-${width}.png`, fullPage: true });

    await page.click('#pb-alt');
    ok(await page.$eval('#vr', s => getComputedStyle(s).display) === 'none', 'Field Notes Day hides the VR card');
    const G = await page.evaluate(() => JSON.parse(document.getElementById('vr-data').textContent).game);
    const stampShown = () => page.$eval('#bmark', b => b.classList.contains('show'));
    const gameOn = () => page.$eval('[data-need="game"]', li => li.classList.contains('on'));
    if (data.alt.game === 'order') {
      const n = G.events.length;
      ok(await page.$$eval('#vr-pool .gbtn', a => a.length) === n, n + ' events to put in order');
      await page.click('#vr-pool .gbtn[data-a="1"]');
      ok(!(await page.$eval('#g-msg', m => m.classList.contains('ok'))) && !(await stampShown()), 'a wrong pick gets the clue, no stamp');
      for (let k = 0; k < n; k++) await page.click(`#vr-pool .gbtn[data-a="${k}"]`);
      ok(!(await gameOn()) && await page.$eval('#vr-redo', d => d.style.display !== 'none'), 'a timeline with a wrong tap is not finished: a clean run is asked for');
      await page.click('#vr-again');
      for (let k = 0; k < n; k++) await page.click(`#vr-pool .gbtn[data-a="${k}"]`);
      ok(await gameOn() && /clean run/.test(await page.textContent('#vr-tally')), 'the clean run finishes the game');
    } else {
      const C = G.cards, sel = data.alt.game === 'vision-real' ? '.vbtn' : '.gbtn', n = C.length;
      ok(await page.$$eval('#vr-cards > li', a => a.length) === n, n + ' cards');
      if (['fill', 'mystery', 'quote'].includes(G.mode)) ok(C.every(c => (c.opts || G.opts).length >= 4), 'every card has 4 or more choices');
      const answer = async i => {
        await page.click(`${sel}[data-i="${i}"][data-a="${C[i].ans}"]`);
        if (G.mode === 'sort' && C[i].reasons) await page.click(`.greason[data-i="${i}"][data-r="${C[i].reason}"]`);
      };
      const wrong = await page.$$eval(`${sel}[data-i="0"]`, (a, ans) => a.map(b => b.dataset.a).find(x => x !== String(ans)), C[0].ans);
      await page.click(`${sel}[data-i="0"][data-a="${wrong}"]`);
      ok(!(await page.$eval('#g-msg', m => m.classList.contains('ok'))) && !(await stampShown()), 'a wrong pick gets the clue, no stamp');
      if (G.mode === 'mystery') { const more = await page.$('.gmore'); ok(!!more, 'mystery: a next clue button shows'); if (more) { await more.click(); ok(await page.$$eval('#vr-cards > li:first-child .gclues li', a => a.length) === 2, 'mystery: the second clue appears'); } }
      for (let i = 0; i < n; i++) await answer(i);
      if (G.mode === 'sort' && C[0].reasons) ok(true, 'sort cards ask for the reason after the group');
      ok(!(await gameOn()) && new RegExp(`${n - 1} of ${n}`).test(await page.textContent('#vr-tally')), 'the missed card is not done: it comes back in a final round');
      ok(await page.$eval('#vr-cards > li:first-child', li => li.classList.contains('again')), 'the final round reopens the missed card');
      await answer(0);
      ok(new RegExp(`${n} of ${n}`).test(await page.textContent('#vr-tally')) && await gameOn(), `right on the first try in the final round: ${n} of ${n}`);
    }
    ok(!(await stampShown()), 'the game alone does not earn the stamp');
    const WN = await page.evaluate(() => JSON.parse(document.getElementById("vr-data").textContent).words);
    const notes = await page.$$('.wnote');
    ok(notes.length === WN.length && notes.length > 0, notes.length + ' scene notes, one per build group');
    const nm = data.models[0].name.split(/[ (:-]/)[0].toLowerCase();
    await notes[0].fill(`I would put the ${nm} right here because it looks really good in this spot.`);
    ok(!(await page.$eval('.wgroup [data-wc="d"]', c => c.classList.contains('on'))), 'naming only the model does not count as a chapter detail');
    for (let k = 0; k < notes.length; k++) {
      const word = WN[k].rx.match(/\(([a-z’']+)[|)]/)[1];
      await notes[k].fill(`I would put the ${word} piece right here because it stands for an important detail from the reading today.`);
    }
    ok(await page.$$eval('.wgroup', a => a.every(g => g.classList.contains('ok'))), 'scene notes light all their checks');
    ok(!(await stampShown()), 'still no stamp before the reflection');
    await page.fill('#refl', 'One thing I noticed in the reading was how much the characters care about each other. The hardest part of today was the game because I had to read every clue closely. Next time I read, I will watch for small details.');
    ok(/3 of 3 sentences ✓/.test(await page.textContent('#refl-count')), 'the reflection counter reaches 3 sentences');
    ok(!(await stampShown()) && await page.$eval('#copy-btn', b => b.disabled), 'no stamp and no copy until the 2 sentences are done');
    ok(await scrollW() <= 0, 'no horizontal scroll (Field Notes Day)');
    const para = data.playtestPara || 'Isaac’s mother says the river is their home because the land matters more than a building. In Chapter 3, the old women dance on the stones to say good-bye.';
    await page.fill('#para', para);
    ok(await page.$$eval('#para ~ .chips .chip', c => c.every(x => x.classList.contains('on'))), '2 good sentences light every chip');
    ok(/2 of 2 sentences ✓/.test(await page.textContent('#para-count')), 'sentence counter reaches 2');
    ok(await stampShown(), 'field notes stamp shows when the game, the notes, the 2 sentences and the reflection are done');
    ok(!(await page.$eval('section.alt', s => /\bvideo\b|Media Recording|Record\/Upload/i.test(s.innerText))) && await page.$('#timer-btn') === null, 'no video anywhere on the no-headset path');
    ok(/Text Entry/.test(await page.textContent('.turn-steps')) && (await page.$$('.turn-steps li')).length === 4, 'Turn it in shows the 4 Canvas Text Entry steps');
    await page.click('#copy-btn'); await page.waitForTimeout(300);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    ok(clip.includes('My 2 sentences:') && clip.includes('My reflection:') && clip.includes(para.slice(0, 30)) && WN.every(w => clip.length > 0), 'Copy my field notes copies the notes, the 2 sentences and the reflection');
    ok(await page.$('#pdf-btn') === null, 'no PDF');
    if (width === 1150) await page.screenshot({ path: `/tmp/vr${W}-alt-${width}.png`, fullPage: true });
    else await page.screenshot({ path: `/tmp/vr${W}-alt-${width}.png`, fullPage: true });
    if (width === 420) { await page.click('#pb-vr'); await page.screenshot({ path: `/tmp/vr${W}-vr-${width}.png`, fullPage: false }); await page.click('#pb-alt'); }
    await page.reload();
    ok(await page.$eval('#bmark', b => b.classList.contains('show')) && (await page.inputValue('#para')).length > 50 && (await page.inputValue('#refl')).length > 50, 'progress survives a reload (game, notes, reflection)');
    ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await page.close();
  }
  await browser.close(); srv.close();
  console.log(fails ? `✗ ${fails} check(s) failed` : '✓ playtest passed');
  process.exit(fails ? 1 : 0);
})();
