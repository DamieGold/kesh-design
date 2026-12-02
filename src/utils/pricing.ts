import type { PriceDisplayMode } from '../types';

export interface PricedItemLike {
  priceAmount?: number;
  priceMode?: PriceDisplayMode;
  priceUnit?: string;
  showPrice?: boolean;
}

export function formatNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₦${safe.toLocaleString('en-NG')}`;
}

export interface FormattedPriceDisplay {
  hasVisiblePrice: boolean;
  label: string;
  unit: string;
}

export function getPriceDisplay(item: PricedItemLike): FormattedPriceDisplay {
  const show = Boolean(item.showPrice);
  const amount = typeof item.priceAmount === 'number' ? item.priceAmount : 0;
  const mode: PriceDisplayMode = item.priceMode ?? 'quote-only';
  const unit = (item.priceUnit ?? '').trim();

  if (!show || mode === 'quote-only' || amount <= 0) {
    return {
      hasVisiblePrice: false,
      label: 'Price on Request',
      unit: '',
    };
  }

  const formatted = formatNaira(amount);
  return {
    hasVisiblePrice: true,
    label: mode === 'starting-from' ? `From ${formatted}` : formatted,
    unit,
  };
}
