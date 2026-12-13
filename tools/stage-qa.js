import { pitchedFraction } from "./stage-pitch.ts";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const base = process.argv[2] || "http://127.0.0.1:5318/";
const out = process.argv[3] || "out/stage";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(base);
    await page.waitForSelector("#cast[data-faces=ready]");
    await page.waitForFunction(() => document.querySelector("audio").readyState >= 2);
    const capture = async (name) => {
      await page.waitForTimeout(250);
      await page.screenshot({ path: out + "/" + width + "-" + name + ".png" });
      assert.equal(await page.locator("#notice").textContent(), "");
      assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    };
    await capture("idle");
    assert.equal(await page.locator("#cues button").count(), 5);
    const { levels, opening, sampleRate } = await page.evaluate(async () => {
      const media = document.querySelector("audio");
      const buffer = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(
        await (await fetch(media.src)).arrayBuffer(),
      );
      const data = buffer.getChannelData(0);
      const rms = [];
      for (let i = 0; i < data.length - buffer.sampleRate; i += buffer.sampleRate) {
        let sum = 0;
        for (let j = 0; j < buffer.sampleRate; j++) sum += data[i + j] ** 2;
        rms.push(Math.sqrt(sum / buffer.sampleRate));
      }
      return { levels: rms, opening: Array.from(data.slice(0, 6 * buffer.sampleRate)), sampleRate: buffer.sampleRate };
    });
    assert(pitchedFraction(opening, sampleRate) > 0.35, "Expected a pitched lead vocal in the opening six seconds");
    assert(levels.length > 150 && levels.slice(-6).some((level) => level > 0.005));
    assert(levels.filter((level) => level > 0.001).length > levels.length * 0.85);
    await page.click("#play");
    await page.waitForFunction(() => document.querySelector("audio").currentTime > 0.4);
    await page.waitForSelector("#caption:not(:empty)");
    await capture("wire");
    assert.equal(await page.locator("select").count(), 1);
    assert.equal(await page.locator("#song").count(), 1);
    assert.equal(await page.locator("#caption").textContent(), "In the merry month of June, from home I started.");
    await page.click("#play");
    await page.locator("#cues button").last().click();
    await page.waitForFunction(() => document.querySelector("#caption").textContent.includes("One"));
    await page.locator("#seek").evaluate((el) => {
      el.value = el.max * 0.98;
      el.dispatchEvent(new Event("input"));
    });
    await page.waitForFunction(() => document.querySelector("audio").currentTime > 100);
    await capture("ending");
    await page.click("#cc");
    assert(await page.locator("#caption").isHidden());
    await page.click("#repeat");
    assert(await page.evaluate(() => document.querySelector("audio").loop));
    await page.click("#next");
    await page.waitForFunction(() => document.title.startsWith("Dublin Dawn"));
    await page.click("#play");
    await page.waitForFunction(() => document.querySelector("audio").currentTime > 0.25);
    await page.click("#prev");
    await page.waitForFunction(() => document.title.includes("Rocky") && document.querySelector("audio").currentTime > 0.3);
    await page.click("#expand");
    await page.waitForFunction(() => !!document.fullscreenElement || document.body.classList.contains("wide"));
    await page.click("#expand");
    await page.click("header a");
    await page.waitForSelector("#root button");
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
