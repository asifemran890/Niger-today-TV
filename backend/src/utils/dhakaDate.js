const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DHAKA_OFFSET_IN_MS = 6 * 60 * 60 * 1000;

const getDhakaDayRange = (date, offsetDays) => {
  const dhakaDate = new Date(date.getTime() + DHAKA_OFFSET_IN_MS);
  const start = Date.UTC(
    dhakaDate.getUTCFullYear(),
    dhakaDate.getUTCMonth(),
    dhakaDate.getUTCDate() + offsetDays,
  ) - DHAKA_OFFSET_IN_MS;

  return {
    start: new Date(start),
    end: new Date(start + DAY_IN_MS),
  };
};

const getDhakaDateKey = (date) => {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

module.exports = {
  getDhakaDayRange,
  getDhakaDateKey,
};
