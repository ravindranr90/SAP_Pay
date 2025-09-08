
import { Page, expect } from "@playwright/test";


export class SAPPostPayPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto("https://my426318.s4hana.cloud.sap/ui#Customer-postPayment");
  }

  async login(username: string, password: string) {
    await this.page.locator('//input[@placeholder="Email, User ID or Login Name"]').fill(username);
    await this.page.locator('//div[@class="fn-button__text"]').click();
    await this.page.getByLabel('Password *').fill(password);
    await this.page.getByRole('button', { name: /sign in/i }).click();
  }

  async fillPaymentDetails() {
    await this.page.waitForSelector(`//input[contains(@id,'post.docDateInput-datePicker-inner')]`);
    await this.page.locator(`//input[contains(@id,'post.docDateInput-datePicker-inner')]`).fill("2025-09-02");
    await this.page.locator(`//input[contains(@id,"post.fiscalPeriod-input-inner")]`).fill("09");
    await this.page.locator(`//input[contains(@id,"post.gLAccount-input-inner")]`).click();
    await this.page.locator('(//bdi[text()="Petty Cash"])[1]').click();
    await this.page.locator(`//span[contains(@id,'post.amountInTransCrcyInput-sfEdit-input-vhi')]`).click();
    await this.page.locator(`(//input[@aria-label="Search"])[1]`).fill("INR");
    await this.page.locator(`//div[contains(@id,"post.amountInTransCrcyInput-sfEdit-input-valueHelpDialog-smartFilterBar-btnBasicSearch-search")]`).click();
    await this.page.locator(`//span[text()="Indian Rupee"]`).click();
    await this.page.locator(` //input[contains(@id,"post.amountInTransCrcyInput-input-inner")]`).fill("500");
    await this.page.locator(`//bdi[text()="Post"]`).click();
  }

  async handleError() {
    const errorMsg = await this.page.locator(`//div[@class="sapMSLITitleOnly"]`).textContent();
    expect(errorMsg).toContain("Posting is only possible with a zero balance; correct document");
    await this.page.locator(`//bdi[text()="OK"]`).click();
  }

  async selectAccountType() {
    await this.page.locator(`//bdi[text()="Account Type/Account ID"]//following::span[text()="Customer"]`).click();
    await this.page.locator(`//li[contains(@id,"post.AccountType.Customer")]`).click();
    await this.page.locator(`//span[contains(@id,'post.customerAccountInput-input-vhi')]`).click();
    await this.page.waitForSelector('text=Select: Customer', { timeout: 30000 });
    await this.page.locator('text=SILVERSTAR').first().click();
    await this.page.locator(`(//bdi[text()="Propose Items"])[1]`).click();
  }

  async postAmount() {
    await this.page.waitForSelector(`(//span[contains(@id,'amountText')])`);
    const columnValues = await this.page.locator(`(//span[contains(@id,'amountText')])`).all();
    const count = columnValues.length;

    let amountToUse: number | null = null;

    for (let index = 0; index < count; index++) {
      await this.page.waitForTimeout(1000);
      const elementText = await columnValues[index].innerText();

      if (elementText === null) {
        break;
      }

      const cleanText = elementText.replace(/[^\d.-]/g, "").trim();
      const value = Number(cleanText);

      if (!isNaN(value) && value > 0) {
        amountToUse = value;
        await this.page.locator(`//tr[.//span[text()='${elementText}']]//button`).click();  
        await this.page.locator(` //input[contains(@id,"post.amountInTransCrcyInput-input-inner")]`).fill(amountToUse?.toString() || "NULL");
        await this.page.locator(`//bdi[text()="Post"]`).click();

        const successMsg = await this.page.locator('//span[contains(text(),"Success")]').textContent();
        expect(successMsg).toContain("Success");
        break;
      } else if (value < 0) {
        // Negative value, log for debugging
        console.log(`negative value: ${value}`);
      }
    }
  }
}
