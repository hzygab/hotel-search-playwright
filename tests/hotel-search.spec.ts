import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ResultsPage } from '../pages/ResultsPage';
import { searchData, urls, filterData, negativeData } from '../test-data/search.data';
import { toDate, toIsoDate } from '../utils/dates';

test('TC01 - searching a destination with valid dates and opens results for those dates', async ({ page }) => {
  const home = new HomePage(page);
  const checkIn = toDate(searchData.checkIn);
  const checkOut = toDate(searchData.checkOut);

  await home.open();
  await home.selectDestination(searchData.destination);
  await home.selectDates(searchData.checkIn, searchData.checkOut);
  await home.search();

  await expect(page).toHaveURL(urls.results);
  await expect(page).toHaveURL(new RegExp(`keyword=${searchData.destination}`));
  await expect(page).toHaveURL(new RegExp(`startDate=${toIsoDate(checkIn)}`));
  await expect(page).toHaveURL(new RegExp(`endDate=${toIsoDate(checkOut)}`));
});

test('TC02 - sorting by price low to high orders hotels by member price', async ({ page }) => {
  const home = new HomePage(page);
  const results = new ResultsPage(page);

  await home.open();
  await home.selectDestination(searchData.destination);
  await home.selectDates(searchData.checkIn, searchData.checkOut);
  await home.search();
  await expect(page).toHaveURL(urls.results);

  await results.sortByPriceLowToHigh();

  await expect(results.sortLowToHigh).toBeChecked();
  await expect(page).toHaveURL(urls.sortByPrice);
  await expect(page).toHaveURL(urls.sortAscending);
  await expect(results.memberPriceLabels.first()).toBeVisible();

  let seen: number[] = [];
  try {
    await expect
      .poll(
        async () => {
          seen = await results.getMemberPrices();
          return seen.length > 1 && seen.every((p, i) => i === 0 || p >= seen[i - 1]);
        },
        { timeout: 15_000, message: 'member prices should be in ascending order' }
      )
      .toBe(true);
  } catch (error) {
    console.log('Member prices the test read:', seen);
    throw error;
  }
});

test('TC03 - filtering by a hotel collection updates the results', async ({ page }) => {
  const home = new HomePage(page);
  const results = new ResultsPage(page);

  await home.open();
  await home.selectDestination(searchData.destination);
  await home.selectDates(searchData.checkIn, searchData.checkOut);
  await home.search();
  await expect(page).toHaveURL(urls.results);
  await expect(results.memberPriceLabels.first()).toBeVisible({ timeout: 30_000 });
  await expect(page).not.toHaveURL(urls.anyCategory);

    const countBefore = await results.waitForStableHotelCount();

  await results.applyCollectionFilter(filterData.collectionName);

  // The filter is applied in the page state and in the URL
  await expect(results.collectionCheckbox(filterData.collectionName)).toBeChecked();
  await expect(page).toHaveURL(new RegExp(`categories=${filterData.categoryId}`));

  // Results are refreshed and still shown
  await results.waitForResultsToLoad();
  await expect(results.memberPriceLabels.first()).toBeVisible();

  // A filter can narrow results but never add hotels
  const countAfter = await results.waitForStableHotelCount();
  console.log(`Hotels before filter: ${countBefore}, after filter: ${countAfter}`);
  expect(countAfter).toBeGreaterThan(0);
  expect(countAfter).toBeLessThanOrEqual(countBefore);
});

test('TC04 - unknown destination shows a no-hotels-found message', async ({ page }) => {
  const home = new HomePage(page);
  const results = new ResultsPage(page);

  await home.open();
  await home.typeDestination(negativeData.unknownDestination);

  // No suggestion exists for this text
  await expect(home.destinationSuggestions(negativeData.unknownDestination)).toHaveCount(0);

  await home.submitDestinationWithEnter();

  await expect(home.messageMatching(negativeData.noResultsMessage)).toBeVisible({ timeout: 15_000 });

  // No hotel results are shown
  await expect(results.memberPriceLabels).toHaveCount(0);
});

test('TC05 - days before the chosen check-in cannot be selected as check-out', async ({ page }) => {
  const home = new HomePage(page);
  const { selectedCheckIn, earlierDate } = negativeData.invalidDateRange;
  await home.open();
  await home.selectDestination(searchData.destination);

  await home.datePicker.open();
  await home.datePicker.selectDay(selectedCheckIn);

  // An earlier day is now disabled, so it cannot be chosen as check-out
  await expect(home.datePicker.dayCellFor(earlierDate).first()).toHaveClass(/-disabled/);
});