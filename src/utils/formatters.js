import dayjs from 'dayjs';

/**
 * Formats a number as currency (e.g. +$1,250.00 or -$450.00)
 */
export const formatCurrency = (amount, currency = 'USD', showSign = false) => {
  const num = Number(amount) || 0;
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(num));

  if (num < 0) return `-${formatted}`;
  if (num > 0 && showSign) return `+${formatted}`;
  return formatted;
};

/**
 * Formats percentage
 */
export const formatPercentage = (val) => {
  const num = Number(val) || 0;
  const prefix = num > 0 ? '+' : '';
  return `${prefix}${num.toFixed(1)}%`;
};

/**
 * Formats Date string using Day.js
 */
export const formatDate = (dateStr, format = 'MMM DD, YYYY') => {
  if (!dateStr) return 'N/A';
  return dayjs(dateStr).format(format);
};

/**
 * Formats Input Date string for HTML date inputs (YYYY-MM-DD)
 */
export const formatDateForInput = (dateStr) => {
  if (!dateStr) return dayjs().format('YYYY-MM-DD');
  return dayjs(dateStr).format('YYYY-MM-DD');
};
