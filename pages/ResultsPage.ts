import { Page, Locator, expect } from '@playwright/test';

export class ResultsPage {
  readonly sortLowToHigh: Locator;       // the hidden real radio input
  readonly sortLowToHighLabel: Locator;  // the visible styled control
  readonly memberPriceLabels: Locator;
  readonly nonMemberPriceLabels: Locator;

  constructor(private page: Page) {
    this.sortLowToHigh = page.getByRole('radio', { name: 'Price: Low - High' });
    this.sortLowToHighLabel = page.locator('label:visible:has(#sortPriceA)');
    this.memberPriceLabels = this.priceValues(/^\s*MEMBER RATES FROM\s*$/i);
    this.nonMemberPriceLabels = this.priceValues(/^\s*NON-MEMBER RATES\s*$/i);
  }

  // Finds the price shown right under a given label (e.g. "MEMBER RATES FROM")
  private priceValues(labelText: RegExp): Locator {
    return this.page
      .locator('span:visible', { hasText: labelText })
      .locator('xpath=following-sibling::h5[1]');
  }

  private async readPrices(locator: Locator): Promise<number[]> {
    const texts = await locator.allInnerTexts();
    return texts.map(t => Number(t.replace(/[^\d.]/g, '')));
  }

  async getMemberPrices(): Promise<number[]> {
    return this.readPrices(this.memberPriceLabels);
  }

  async getNonMemberPrices(): Promise<number[]> {
    return this.readPrices(this.nonMemberPriceLabels);
  }

  // Number of hotels currently listed (one member price per hotel)
  async getHotelCount(): Promise<number> {
    return this.memberPriceLabels.count();
  }

  // Filters are greyed out until results finish loading
  async waitForResultsToLoad() {
    await expect(this.sortLowToHigh).toBeEnabled({ timeout: 30_000 });
  }

  async sortByPriceLowToHigh() {
    await this.waitForResultsToLoad();
    await this.sortLowToHighLabel.click();
  }

  // Hotel collection filters (e.g. "Midscale"), chosen by name
  collectionCheckbox(name: string): Locator {
    return this.page.getByRole('checkbox', { name });
  }

  collectionLabel(name: string): Locator {
    return this.page.locator('label:visible', {
      hasText: new RegExp(`^\\s*${name}\\s*$`),
    });
  }

  async applyCollectionFilter(name: string) {
    await this.waitForResultsToLoad();
    await this.collectionLabel(name).click();
  }

    // Waits until results have finished loading and the hotel count stops changing
  async waitForStableHotelCount(): Promise<number> {
    await this.waitForResultsToLoad();
    let last = -1;
    await expect
      .poll(
        async () => {
          const current = await this.getHotelCount();
          const stable = current > 0 && current === last;
          last = current;
          return stable;
        },
        { timeout: 30_000, intervals: [1_000], message: 'hotel count should settle' }
      )
      .toBe(true);
    return last;
  }
}