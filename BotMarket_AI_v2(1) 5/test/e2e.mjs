import { createRequire } from 'node:module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { start } from './server.mjs';
const OUT = process.env.SHOTS || '/tmp/shots'; fs.mkdirSync(OUT, { recursive: true });
const { server, port, env } = await start(0); const base = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ args: ['--disable-features=PrivateNetworkAccessChecks,LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessPermissionPrompt,LocalNetworkAccessPermissionPrompt'] });
const errors = [];
const watch = (page) => { page.on('pageerror', (e) => errors.push('pageerror: ' + e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/status of 4\d\d|503/.test(m.text())) errors.push('console: ' + m.text()); }); };
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, locale: 'ar' });
const page = await ctx.newPage(); watch(page);
const step = (s) => console.log('✓', s);

// ---- Store (Arabic, mobile)
await page.goto(base + '/?lang=ar'); await page.waitForSelector('.card');
assert.equal(await page.locator('.card').count(), 6); assert.equal(await page.getAttribute('html', 'dir'), 'rtl');
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'no horizontal overflow (ar)');
await page.screenshot({ path: `${OUT}/01-store-ar.png`, fullPage: false }); step('store renders 6 products in RTL, no overflow');

// demo chat
await page.locator('[data-act=detail]').nth(1).click(); await page.waitForSelector('#demoChat input');
await page.fill('#demoChat input', 'كم سعر الكشف؟'); await page.press('#demoChat input', 'Enter');
await page.waitForSelector('#demoChat .msg:not(.user):not(.typing) >> nth=1'); const reply = await page.locator('#demoChat .msg').last().textContent();
assert.match(reply, /رد تجريبي/); assert.match(env.AI.calls.at(-1).messages[0].content, /مركز الشفاء الطبي/); step('demo bot chat (AR) hits AI with fictional clinic context');
await page.screenshot({ path: `${OUT}/02-demo-chat-ar.png` });
await page.locator('[data-act=add][data-close]').click();
await page.locator('[data-act=add]').nth(3).click(); // restaurant
assert.equal(await page.textContent('#count'), '2'); step('add to cart (modal + grid) works, count=2');

// cart + checkout
await page.goto(base + '/#/cart'); await page.waitForSelector('.line'); await page.click('a.btn[href="#/checkout"]');
await page.waitForSelector('#coForm');
await page.fill('#f_name', '<img src=x onerror=window.__xss=1>سارة'); await page.fill('#f_contact', 'sara@example.com');
const det = page.locator('details[data-product]');
await det.nth(0).locator('[data-k=business_name]').fill('<b>عيادة النور</b>'); await det.nth(0).locator('[data-k=knowledge]').fill('الكشف 60 دينار. ساعات العمل 9-5. الأسنان والجلدية.');
await det.nth(1).locator('[data-k=business_name]').fill('مطعم الريف');
await page.screenshot({ path: `${OUT}/03-checkout-ar.png` });
await page.click('#coBtn'); await page.waitForURL(/#\/order\/BM-/); await page.waitForSelector('.panel[data-bot]');
assert.equal(await page.locator('.panel[data-bot]').count(), 2); assert.equal(await page.evaluate(() => window.__xss), undefined, 'no XSS'); step('order submitted, redirected to order page, XSS payloads inert');
const url = page.url(); const [, ref, token] = /#\/order\/([^/]+)\/([^/]+)/.exec(url);
await page.waitForSelector('iframe'); const frame = page.frameLocator('iframe').first(); await frame.locator('.chatbox input').fill('مرحبا'); await frame.locator('.chatbox input').press('Enter');
await frame.locator('.msg:not(.user):not(.typing)').nth(1).waitFor(); step('owner can test DRAFT bot inside iframe using token');
await page.screenshot({ path: `${OUT}/04-order-pending-ar.png`, fullPage: true });
// edit bot
await page.locator('details:has-text("تعديل المعلومات") summary').first().click(); await page.locator('.cfg [data-k=hours]').first().fill('10-6'); await page.click('[data-act=savebot] >> nth=0'); await page.waitForSelector('[data-saved]:has-text("✓")'); step('customer edits bot settings');

// ---- Admin
const admin = await ctx.newPage(); watch(admin);
await admin.goto(base + '/admin'); await admin.waitForSelector('#loginForm');
await admin.fill('#pw', 'wrong'); await admin.click('#loginForm button'); await admin.waitForSelector('.notice.err'); step('wrong password rejected');
await admin.fill('#pw', 'correct horse battery'); await admin.click('#loginForm button'); await admin.waitForSelector('.kpis'); await admin.screenshot({ path: `${OUT}/05-admin-dash.png` });
await admin.click('[data-tab=orders]'); await admin.waitForSelector('table'); const nameCell = await admin.locator('tbody td').nth(1).innerText(); assert.ok(nameCell.includes('<img src=x'), 'XSS shown as text'); assert.equal(await admin.evaluate(() => window.__xss), undefined);
await admin.click('[data-open]'); await admin.waitForSelector('.modal'); await admin.screenshot({ path: `${OUT}/06-admin-order.png` });
await admin.fill('#payref', 'CASH-001'); await admin.click('[data-oact=approve]'); await admin.waitForSelector('.modal', { state: 'detached' }); step('admin approves order → delivery');
await admin.click('[data-tab=dash]'); await admin.waitForSelector('.kpi'); assert.match(await admin.locator('.kpi').nth(2).innerText(), /1/);

// ---- Delivered: embed + hosted bot on a third-party page
await page.reload(); await page.waitForSelector('pre'); const embed = await page.locator('pre').nth(1).textContent(); assert.match(embed, /^<script src="http.*embed\.js" data-bot="[a-z0-9]+" defer><\/script>$/);
await page.screenshot({ path: `${OUT}/07-order-delivered-ar.png`, fullPage: true });
const botId = /data-bot="([a-z0-9]+)"/.exec(embed)[1];
const site = await ctx.newPage(); watch(site);
await site.route('https://customer-site.test/', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html><body><h1>Customer website</h1>${embed}</body></html>` }));
await site.goto('https://customer-site.test/'); await site.waitForSelector('button[aria-label=Chat]'); await site.click('button[aria-label=Chat]');
const ef = site.frameLocator('iframe[title=Chat]'); await ef.locator('.chatbox input').waitFor();
await ef.locator('.chatbox input').fill('hello'); await ef.locator('.chatbox input').press('Enter'); await ef.locator('.msg:not(.user):not(.typing)').nth(1).waitFor();
await site.screenshot({ path: `${OUT}/08-embed-widget.png` }); step('embed widget works on a third-party page (iframe, public active bot)');
await ef.locator('#leadBtn').click(); await ef.locator('#l_contact').fill('0911112222'); await ef.locator('#l_msg').fill('احجزوا لي موعد'); await ef.locator('#lead button[type=submit]').click(); await ef.locator('#l_res .notice.ok').waitFor(); step('lead captured from widget');
await page.reload(); await page.waitForSelector('table'); assert.match(await page.locator('table').innerText(), /احجزوا لي موعد/); step('customer sees the lead on their order page');
assert.equal(await ef.locator('#warn').isVisible(), true); step('clinic bot shows no-diagnosis notice');

// ---- English / LTR
const en = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, locale: 'en-US' }); const p2 = await en.newPage(); watch(p2);
await p2.goto(base + '/'); await p2.waitForSelector('.card'); assert.equal(await p2.getAttribute('html', 'dir'), 'ltr'); assert.match(await p2.textContent('h1'), /serves/);
assert.equal(await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'no horizontal overflow (en)');
await p2.screenshot({ path: `${OUT}/09-store-en.png` }); await p2.click('#langBtn'); assert.equal(await p2.getAttribute('html', 'dir'), 'rtl'); await p2.click('#langBtn'); step('English LTR store + language toggle');
await p2.goto(base + `/bot/${botId}`); await p2.waitForSelector('.chatbox'); await p2.screenshot({ path: `${OUT}/10-hosted-bot.png` });
await p2.goto(base + '/bot/zzzzzz'); assert.match(await p2.content(), /Not found/);
// desktop admin screenshot
const dsk = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const d = await dsk.newPage(); await d.goto(base + '/'); await d.waitForSelector('.card'); await d.screenshot({ path: `${OUT}/11-store-desktop.png` });

console.log('JS errors:', errors.length ? errors : 'none'); assert.equal(errors.length, 0);
await browser.close(); server.close(); console.log('E2E PASSED');
