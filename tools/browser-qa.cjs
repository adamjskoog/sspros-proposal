/* Run where Chromium can launch. Screenshots still need human inspection. */
const { chromium } = require('playwright');
const { createServer } = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'inbox-redesign');
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json' };

async function main() {
  await fs.mkdir(output, { recursive: true });
  const server = createServer(async (req, res) => {
    try {
      const requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = path.resolve(root, '.' + (requested === '/' ? '/index.html' : requested));
      const relative = path.relative(root, file);
      if (relative.startsWith('..') || path.isAbsolute(relative)) { res.writeHead(403); res.end(); return; }
      const data = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const origin = `http://127.0.0.1:${server.address().port}`;
    const files = ['index.html','dashboard.html','estimate.html','details.html','service-concept.html','evaluation.html','brief.html','role-summary.html','website-review.html','estimator-plan.html','resume.html','downloads/office-kit/START-HERE.html'];
    for (const [label, width, height] of [['desktop',1440,1000],['compact',1024,768],['tablet',768,1024],['phone',390,844],['narrow',320,740]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = []; page.on('pageerror', error => errors.push(error.message));
      // Local fallback fonts make this check reproducible without external network access.
      await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      const overflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label}: horizontal overflow`);
      for (const file of files) {
        await page.goto(origin + '/' + file); await overflow();
        await page.screenshot({ path:path.join(output,`${label}-${path.basename(file,'.html')}.png`), fullPage:true });
        if (file === 'estimator-plan.html') {
          await page.screenshot({ path:path.join(output,`${label}-estimator-first-screen.png`) });
          if (label === 'desktop') {
            await page.pdf({ path:path.join(output,'estimator-plan-print.pdf'), format:'Letter', printBackground:true });
          }
        }
      }
      await page.goto(origin + '/index.html');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link');
      await page.keyboard.press('Enter');
      await page.locator('#work-sample').screenshot({ path:path.join(output,`${label}-section-two.png`) });
      await page.goto(origin + '/dashboard.html');
      await page.locator('.request-row[data-id="C01"]').click();
      assert.equal(await page.locator('#panel').isVisible(),true);
      const original = await page.locator('#original-draft').textContent();
      await page.locator('#f-draft').fill('Please send the floor plan for review.');
      await page.locator('#f-assignee').selectOption('office');
      assert.equal(await page.locator('#f-draft').inputValue(),'Please send the floor plan for review.');
      await page.screenshot({ path:path.join(output,`${label}-request.png`), fullPage:true });
      await overflow();
      if (width < 1180) {
        assert.equal(await page.locator('#detail-dialog').evaluate(el => el.open),true);
        // Native dialog must retain keyboard focus, including on wraparound.
        await page.locator('#panel-close').focus(); await page.keyboard.press('Shift+Tab');
        assert.equal(await page.evaluate(() => document.querySelector('#detail-dialog').contains(document.activeElement)),true);
      }
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.id),'C01');
      await page.reload();
      await page.locator('.request-row[data-id="C01"]').click();
      assert.equal(await page.locator('#f-draft').inputValue(),'Please send the floor plan for review.');
      assert.equal(await page.locator('#original-draft').textContent(),original);
      await page.locator('#btn-approve').click();
      assert.match(await page.locator('#panel-status').textContent(),/Approved · not sent/);
      await page.locator('#f-draft').fill('Revised after approval.');
      assert.equal(await page.locator('#btn-approve').isEnabled(),true);
      await page.locator('#f-next').fill('Request the floor plan.');
      await page.locator('#f-due').fill('2027-01-18T10:30');
      await page.locator('#followup-form button[type="submit"]').click();
      assert.equal(await page.locator('#followup-error').isVisible(),false);
      await page.keyboard.press('Escape');
      await page.locator('[data-view="followups"]').click();
      assert.equal(await page.locator('.request-row[data-id="C01"]').count(),1);
      await page.locator('[data-view="inbox"]').click();
      await page.locator('.request-row[data-id="P1"]').click();
      assert.equal(await page.locator('#draft-block').isVisible(),false);
      await page.locator('#callback-outcome').selectOption('attempted');
      await page.locator('#btn-called').click();
      assert.equal(await page.evaluate(() => window.Dashboard.item('P1').status),'waiting_us');
      await page.screenshot({ path:path.join(output,`${label}-urgent.png`), fullPage:true });
      await page.keyboard.press('Escape');
      await page.locator('#search').fill('no-matching-example');
      assert.equal(await page.locator('#empty-state').isVisible(),true);
      await page.screenshot({ path:path.join(output,`${label}-empty.png`), fullPage:true });
      await page.locator('#clear-filters').click();
      await page.locator('#open-new').click();
      await page.locator('#new-form button[type="submit"]').click();
      assert.equal(await page.locator('#n-error').isVisible(),true);
      await page.locator('[data-example^="email|Harbor"]').click();
      await page.locator('#new-form button[type="submit"]').click();
      assert.equal(await page.locator('#panel-kind').textContent(),'Sorted in your browser');
      await page.keyboard.press('Escape');
      await page.locator('[data-view="connections"]').click();
      await overflow();
      await page.screenshot({ path:path.join(output,`${label}-connections.png`), fullPage:true });
      await page.goto(origin + '/details.html');
      await overflow();
      await page.locator('#requests').fill('0');
      assert.equal(await page.locator('#hours').textContent(),'-1.0');
      await page.locator('#requests').fill('');
      assert.equal(await page.locator('#value-error').isVisible(),true);
      await page.locator('#requests').fill('20');
      await overflow();
      await page.screenshot({ path:path.join(output,`${label}-expanded.png`), fullPage:true });
      assert.deepEqual(errors,[]);
      await page.close();
    }
    const fallback = await browser.newPage({ viewport: {width:390,height:844} });
    await fallback.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await fallback.route('**/eval-results.js', route => route.abort());
    await fallback.goto(origin + '/dashboard.html');
    assert.equal(await fallback.locator('#saved-note').isVisible(),true);
    assert.equal(await fallback.locator('.request-row').count(),8);
    await fallback.screenshot({ path:path.join(output,'phone-fallback.png'), fullPage:true });
    await fallback.close();
    const blocked = await browser.newPage({ viewport: {width:390,height:844} });
    await blocked.addInitScript(() => { Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage blocked for verification');}}); });
    await blocked.goto(origin + '/dashboard.html');
    assert.equal(await blocked.locator('#storage-note').isVisible(),true);
    await blocked.locator('.request-row[data-id="C01"]').click();
    await blocked.locator('#f-draft').fill('This draft stays for the visit.');
    assert.match(await blocked.locator('#draft-save-state').textContent(),/this visit/);
    await blocked.screenshot({path:path.join(output,'phone-storage-unavailable.png'),fullPage:true});
    await blocked.close();
    console.log('PASS: browser interactions and overflow checks. Visually inspect screenshots in ' + output);
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
