import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pageUrl = `file://${resolve(root, "release/kundli.html")}`;
const shotDir = resolve(root, "store/screenshots");
mkdirSync(shotDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--font-render-hinting=none"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  await page.goto(pageUrl, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.querySelectorAll("#place-list, #birth-form").length > 0);
  await page.screenshot({ path: resolve(shotDir, "01-birth-details.png") });

  await page.type("#name", "Sample chart");
  await page.select("#gender", "Other");
  await page.$eval("#date", (input) => { input.value = "1990-08-15"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.$eval("#time", (input) => { input.value = "10:30"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.type("#place", "Jaipur");
  await page.waitForSelector("#place-list button");
  const labels = await page.$$eval("#place-list button", (buttons) => buttons.map((button) => button.innerText));
  if (!labels.some((label) => label.includes("Jaipur"))) {
    throw new Error(`Jaipur missing from results: ${labels.join(" | ")}`);
  }
  await page.click("#place-list button");
  await page.click(".primary");
  await page.waitForSelector("#result h2");
  const jaipurText = await page.$eval("#result", (node) => node.innerText);
  if (!jaipurText.includes("Jaipur") || !jaipurText.includes("Vimshottari")) {
    throw new Error("Jaipur chart did not render");
  }
  await page.screenshot({ path: resolve(shotDir, "02-kundli.png") });
  await page.evaluate(() => document.querySelector("#result .charts").scrollIntoView());
  await page.screenshot({ path: resolve(shotDir, "03-charts.png") });

  await page.click("#sample-button");
  await page.waitForFunction(() => document.querySelector("#result")?.innerText.includes("15°19"));
  const sample = await page.$eval("#result", (node) => node.innerText);
  if (!sample.includes("Capricorn") && !sample.includes("Makara")) {
    throw new Error("Sample chart is missing Capricorn lagna");
  }
  await page.click("#result .result-toolbar button:nth-child(3)");
  await page.waitForFunction(() => document.querySelector("#saved-list strong")?.textContent === "Sample chart");

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.evaluate(() => document.querySelector("#result .charts").scrollIntoView());
  await page.screenshot({ path: resolve(shotDir, "04-mobile.png") });
  console.log("Screenshots written");
  console.log(sample.split("\n").slice(0, 12).join("\n"));
} finally {
  await browser.close();
}
