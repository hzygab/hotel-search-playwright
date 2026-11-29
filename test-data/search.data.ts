import { inMonths } from '../utils/dates';

// Search inputs.
export const searchData = {
  destination: 'Dubai',
  checkIn: { year: 2027, month: 1, day: 1 },
  checkOut: { year: 2027, month: 1, day: 5 },
};

// Expected URL patterns
export const urls = {
  results: /\/search\/hotels/,
  sortByPrice: /sortBy=price/,
  sortAscending: /sortDirection=asc/,
  anyCategory: /categories=/,
};

// Hotel collection filter used in the filter test
export const filterData = {
  collectionName: 'Midscale', //Can also try other category like Signature Luxury at 421
  categoryId: '349', // value the site adds to the URL as categories=349
};

// Negative scenario inputs and expected messages
export const negativeData = {
  unknownDestination: 'zzzzqqqq',
  // regex accepts a straight or curly apostrophe
  noResultsMessage: /couldn.t find any hotels matching your search criteria/i,
  // Pick this day as check-in; the earlier day (same month) must be disabled
    invalidDateRange: {
    selectedCheckIn: { year: 2027, month: 1, day: 14 },
    earlierDate: { year: 2027, month: 1, day: 10 },
  },
};