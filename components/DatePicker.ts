import { Page, Locator } from '@playwright/test';
import { DateSpec, monthsFromToday } from '../utils/dates';

export class DatePicker {
  readonly checkInInput: Locator;
  readonly nextMonthButton: Locator;
  private monthsShown = 0; // months ahead of today that the calendar currently shows

  constructor(private page: Page) {
    this.checkInInput = page.getByRole('textbox', { name: 'Check In' });
    this.nextMonthButton = page.locator('.nice-dates-navigation_next');
  }

  // The calendar cell for a day of the month currently shown
    // The calendar cell for a day of the month currently shown.
  // Matches on the day-number element only, because the first day of a
  // month also shows the month name inside the cell.
  dayCell(day: number): Locator {
    return this.page
      .locator('.nice-dates-day:not(.-outside)')
      .filter({
        has: this.page.locator('.nice-dates-day_date', {
          hasText: new RegExp(`^\\s*${day}\\s*$`),
        }),
      });
  }
    // The calendar cell for a full date. The date must be in the month currently shown.
  dayCellFor(spec: DateSpec): Locator {
    if (monthsFromToday(spec) !== this.monthsShown) {
      throw new Error(
        `${spec.year}-${spec.month}-${spec.day} is not in the month currently shown`
      );
    }
    return this.dayCell(spec.day);
  }

  async open() {
    await this.checkInInput.click();
    this.monthsShown = 0; // the calendar opens on the current month
  }

  private async goToMonth(spec: DateSpec) {
    const target = monthsFromToday(spec);
    if (target < this.monthsShown) {
      throw new Error(`Date ${spec.year}-${spec.month}-${spec.day} is before the month shown`);
    }
    while (this.monthsShown < target) {
      await this.nextMonthButton.click();
      this.monthsShown++;
    }
  }

  async selectDay(spec: DateSpec) {
    await this.goToMonth(spec);
    await this.dayCell(spec.day).first().click();
  }

  // Opens the picker, then picks check-in and check-out
  async selectRange(checkIn: DateSpec, checkOut: DateSpec) {
    await this.open();
    await this.selectDay(checkIn);
    await this.selectDay(checkOut);
  }
}