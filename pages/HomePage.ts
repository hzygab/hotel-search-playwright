import { Page, Locator } from '@playwright/test';
import { DatePicker } from '../components/DatePicker';
import { DateSpec } from '../utils/dates';

export class HomePage {
  readonly destinationInput: Locator;
  readonly searchButton: Locator;
  readonly datePicker: DatePicker;

  constructor(private page: Page) {
    this.destinationInput = page.getByRole('textbox', { name: 'Where to go next?' });
    this.searchButton = page.getByRole('button', { name: 'search' });
    this.datePicker = new DatePicker(page);
  }

  async open() {
    await this.page.goto('/');
  }

  // Types a destination and picks the matching suggestion
  async selectDestination(name: string) {
    await this.destinationInput.fill(name);
    await this.page.getByRole('button', { name, exact: true }).click();
  }

  // Types into the destination box without choosing a suggestion
  async typeDestination(text: string) {
    await this.destinationInput.fill(text);
  }

  // Submits the search from the destination box with the Enter key
  async submitDestinationWithEnter() {
    await this.destinationInput.press('Enter');
  }
  // Selects checkIn and checkOut date ranges
    async selectDates(checkIn: DateSpec, checkOut: DateSpec) {
    await this.datePicker.selectRange(checkIn, checkOut);
  }
  // Click search button
  async search() {
    await this.searchButton.click();
  }

    destinationSuggestions(text: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(text, 'i') });
  }

  messageMatching(pattern: RegExp): Locator {
    return this.page.getByText(pattern);
  }
}