/**
 * Browser QA + screenshot script for the Commerce Configurator demo.
 * Run with the production server on :3100, then: node scripts/qa.mjs
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:3100";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const consoleErrors = [];
const failures = [];
const passes = [];

function check(name, ok, detail = "") {
  if (ok) passes.push(name);
  else failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
}

async function newPage(browser, { width = 1440, height = 900, theme = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  if (theme) {
    await ctx.addInitScript((t) => {
      try {
        localStorage.setItem("theme", t);
      } catch {}
    }, theme);
  }
  const page = await ctx.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`[${page.url()}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => consoleErrors.push(`[${page.url()}] pageerror: ${err.message}`));
  return { ctx, page };
}

async function shot(page, file) {
  // Scroll through the page so whileInView animations complete, then return to top
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const vp = page.viewportSize();
  if (height > 4000) {
    await page.screenshot({ path: `${OUT}/${file}`, clip: { x: 0, y: 0, width: vp.width, height: 4000 } });
  } else {
    await page.screenshot({ path: `${OUT}/${file}`, fullPage: true });
  }
  console.log(`  shot: ${file}`);
}

async function overflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, innerWidth: window.innerWidth };
  });
}

const browser = await chromium.launch();

// ---------- 1. Overflow checks across widths and pages ----------
console.log("Overflow checks…");
for (const width of [360, 390, 768, 1440]) {
  const { ctx, page } = await newPage(browser, { width, height: 900 });
  for (const path of ["/", "/products", "/configure/aura-one", "/checkout"]) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(1100);
    const { scrollWidth, innerWidth } = await overflow(page);
    check(
      `no horizontal overflow ${path} @${width}`,
      scrollWidth <= innerWidth + 1,
      `scrollWidth=${scrollWidth} innerWidth=${innerWidth}`,
    );
  }
  await ctx.close();
}

// ---------- 2. Home light/dark + theme toggle persistence ----------
console.log("Home + theme…");
{
  const { ctx, page } = await newPage(browser);
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1600);
  await shot(page, "home-light.png");

  // toggle to dark via the button, verify class and persistence
  await page.getByRole("button", { name: /switch to dark theme/i }).click();
  await page.waitForTimeout(600);
  const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  check("theme toggle applies .dark", isDark);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const stillDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  check("theme persists after reload", stillDark);
  await shot(page, "home-dark.png");
  await ctx.close();
}

// ---------- 3. Product listing (filters + search + sort) ----------
console.log("Listing…");
{
  const { ctx, page } = await newPage(browser);
  await page.goto(BASE + "/products", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500); // let skeletons resolve
  const cardCount = await page.locator("h3").count();
  check("listing shows all products", cardCount >= 10, `saw ${cardCount}`);

  // search
  await page.getByPlaceholder(/search headphones/i).fill("aura");
  await page.waitForTimeout(700);
  const afterSearch = await page.locator("h3").count();
  check("search filters results", afterSearch === 2, `saw ${afterSearch}`);
  await page.getByPlaceholder(/search headphones/i).fill("");

  // category chip
  await page.getByRole("button", { name: "Accessories", exact: true }).click();
  await page.waitForTimeout(700);
  const accessories = await page.locator("h3").count();
  check("category filter works", accessories === 6, `saw ${accessories}`);
  await page.getByRole("button", { name: "All products", exact: true }).click();

  // color filter
  await page.getByRole("button", { name: /filter by blue/i }).click();
  await page.waitForTimeout(700);
  const blue = await page.locator("h3").count();
  check("color filter works", blue === 2, `saw ${blue}`);
  await page.getByRole("button", { name: /filter by blue/i }).click();

  // sort
  await page.getByLabel("Sort products").selectOption("price-asc");
  await page.waitForTimeout(700);
  const firstName = await page.locator("h3").first().textContent();
  check("sort by price asc", firstName?.includes("Flight Adapter") ?? false, `first=${firstName}`);
  await page.getByLabel("Sort products").selectOption("featured");
  await page.waitForTimeout(900);
  await shot(page, "product-listing.png");

  // empty state
  await page.getByPlaceholder(/search headphones/i).fill("zzzz");
  await page.waitForTimeout(600);
  check("empty state shows", await page.getByText("No matches").isVisible());
  await ctx.close();
}

// ---------- 4. Configurator flow (light + dark shots, price updates, save, compare) ----------
console.log("Configurator…");
{
  const { ctx, page } = await newPage(browser);
  await page.goto(BASE + "/configure/aura-one", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);

  const priceText = () =>
    page.locator("section >> text=Your build >> xpath=..").first().textContent();

  // base price 429
  let t = await priceText();
  check("base price shown", t?.includes("$429") ?? false, `got ${t}`);

  // pick Deep Ocean finish (+20)
  await page.getByRole("button", { name: /deep ocean finish/i }).click();
  await page.waitForTimeout(900);
  t = await priceText();
  check("finish delta applied (+20)", t?.includes("$449") ?? false, `got ${t}`);

  // pick Lambskin (+60)
  await page.getByRole("button", { name: /lambskin/i }).first().click();
  await page.waitForTimeout(900);
  t = await priceText();
  check("material delta applied (+60)", t?.includes("$509") ?? false, `got ${t}`);

  // pick Studio variant (+90)
  await page.getByRole("button", { name: /studio/i }).first().click();
  await page.waitForTimeout(900);
  t = await priceText();
  check("variant delta applied (+90)", t?.includes("$599") ?? false, `got ${t}`);

  // add-on: Oak stand (+59)
  await page.getByRole("button", { name: /oak headphone stand/i }).first().click();
  await page.waitForTimeout(900);
  t = await priceText();
  check("addon applied (+59)", t?.includes("$658") ?? false, `got ${t}`);

  // spec updated by variant
  check("specs update with variant", await page.getByText("Calibrated flat").first().isVisible());

  // compare modal
  await page.getByRole("button", { name: /compare variants/i }).click();
  await page.waitForTimeout(700);
  check("compare modal opens", await page.getByRole("dialog").isVisible());
  await shotIfWanted();
  async function shotIfWanted() {}
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);

  // save config
  await page.getByRole("button", { name: /save configuration/i }).click();
  await page.waitForTimeout(700);
  check("saved builds appear", await page.getByText("Saved builds (demo)").isVisible());

  await shot(page, "configurator-light.png");
  await ctx.close();
}
{
  const { ctx, page } = await newPage(browser, { theme: "dark" });
  await page.goto(BASE + "/configure/aura-one", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: /ember finish/i }).click();
  await page.waitForTimeout(900);
  await shot(page, "configurator-dark.png");
  await ctx.close();
}

// ---------- 5. Cart flow ----------
console.log("Cart…");
{
  const { ctx, page } = await newPage(browser);
  await page.goto(BASE + "/configure/aura-one", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);

  // empty cart state first
  await page.getByRole("button", { name: /open cart/i }).click();
  await page.waitForTimeout(800);
  check("empty cart state", await page.getByText("Your cart is empty").isVisible());
  await page.getByRole("button", { name: /close cart/i }).click();
  await page.waitForTimeout(500);

  // add configured product
  await page.getByRole("button", { name: /add to cart · /i }).click();
  await page.waitForTimeout(1000);
  check("cart drawer opens on add", await page.getByRole("dialog", { name: "Shopping cart" }).isVisible());
  check("free shipping unlocked (429 > 300)", await page.getByText("You unlocked free shipping").isVisible());

  // qty up
  await page.getByRole("button", { name: /increase quantity/i }).click();
  await page.waitForTimeout(700);
  const subtotal = await page
    .getByRole("dialog", { name: "Shopping cart" })
    .locator("dl")
    .textContent();
  check("qty update doubles subtotal", subtotal?.includes("$858") ?? false, `got ${subtotal}`);
  await shot(page, "cart-drawer.png");

  // qty down + remove
  await page.getByRole("button", { name: /decrease quantity/i }).click();
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /^remove /i }).click();
  await page.waitForTimeout(800);
  check("removing last item shows empty state", await page.getByText("Your cart is empty").isVisible());
  await ctx.close();
}

// ---------- 6. Checkout flow ----------
console.log("Checkout…");
{
  const { ctx, page } = await newPage(browser);
  // seed a cart item via configurator
  await page.goto(BASE + "/configure/aura-one", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /add to cart · /i }).click();
  await page.waitForTimeout(700);
  await page
    .getByRole("dialog", { name: "Shopping cart" })
    .getByRole("link", { name: "Checkout" })
    .click();
  await page.waitForURL("**/checkout");
  await page.waitForTimeout(1000);

  // validation: continue with empty form
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(500);
  check("step 1 validation errors", await page.getByText("Enter your full name").isVisible());

  // fill step 1
  await page.getByPlaceholder("Ada Lovelace").fill("Grace Hopper");
  await page.getByPlaceholder("ada@example.com").fill("grace@example.com");
  await page.getByPlaceholder("1 Analytical Engine Way").fill("1 Compiler Court");
  await page.getByPlaceholder("London").fill("Arlington");
  await page.getByPlaceholder("EC1A").fill("22201");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(800);
  check("advanced to step 2", await page.getByText("Payment (mock)").isVisible());

  // invalid card first
  await page.getByPlaceholder("ADA LOVELACE").fill("GRACE HOPPER");
  await page.getByPlaceholder("4242 4242 4242 4242").fill("1234");
  await page.getByPlaceholder("12/28").fill("13/99");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(500);
  check("card validation errors", await page.getByText(/use 16 digits/i).isVisible());
  await shot(page, "checkout-flow.png");

  // fix and continue
  await page.getByPlaceholder("4242 4242 4242 4242").fill("4242 4242 4242 4242");
  await page.getByPlaceholder("12/28").fill("12/28");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(800);
  check("advanced to review", await page.getByText("Ship to").isVisible());

  // place order
  await page.getByRole("button", { name: /place order/i }).click();
  await page.waitForTimeout(2500);
  check("order confirmed", await page.getByText("Order confirmed").isVisible());

  // orders modal shows the new order
  await page.getByRole("button", { name: "Track order" }).click();
  await page.waitForTimeout(1000);
  check("orders modal shows timeline", await page.getByText("Your orders").isVisible());
  await ctx.close();
}

// ---------- 7. Mobile shots ----------
console.log("Mobile…");
{
  const { ctx, page } = await newPage(browser, { width: 390, height: 844 });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1600);
  // open mobile nav briefly to verify it works
  await page.getByRole("button", { name: /open menu/i }).click();
  await page.waitForTimeout(600);
  check("mobile nav opens", await page.getByRole("link", { name: "Shop" }).isVisible());
  await page.getByRole("button", { name: /open menu/i }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/mobile-home.png` });
  console.log("  shot: mobile-home.png");

  await page.goto(BASE + "/configure/aura-one", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: /sage finish/i }).click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/mobile-configurator.png` });
  console.log("  shot: mobile-configurator.png");
  await ctx.close();
}

await browser.close();

// ---------- Report ----------
console.log("\n===== QA REPORT =====");
console.log(`PASS: ${passes.length}`);
for (const p of passes) console.log(`  ✓ ${p}`);
if (failures.length) {
  console.log(`FAIL: ${failures.length}`);
  for (const f of failures) console.log(`  ✗ ${f}`);
}
if (consoleErrors.length) {
  console.log(`CONSOLE ERRORS: ${consoleErrors.length}`);
  for (const e of consoleErrors) console.log(`  ! ${e}`);
} else {
  console.log("CONSOLE ERRORS: none");
}
process.exit(failures.length || consoleErrors.length ? 1 : 0);
