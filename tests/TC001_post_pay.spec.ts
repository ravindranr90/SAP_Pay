
import { test } from "@playwright/test";
import { SAPPostPayPage } from "../pages/SAPPostPayPage";

test("Check Post Pay", async ({ page }) => {
  const postPayPage = new SAPPostPayPage(page);

  await postPayPage.goto();

  await postPayPage.login("babu.manickam@qeagle.com", "Tuna@321");

   await postPayPage.fillPaymentDetails();

  await postPayPage.handleError();

  await postPayPage.selectAccountType();

  await postPayPage.postAmount();
});
