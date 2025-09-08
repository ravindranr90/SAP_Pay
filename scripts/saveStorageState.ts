
import { chromium } from "@playwright/test";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("https://my426318.s4hana.cloud.sap/ui#Customer-postPayment");
  await page.locator('//input[@placeholder="Email, User ID or Login Name"]').fill("babu.manickam@qeagle.com");
  await page.locator('//div[@class="fn-button__text"]').click();
  await page.getByLabel('Password *').fill('Tuna@321');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForSelector('body');
  await page.context().storageState({ path: "storageState.json" });
  await browser.close();
})();
