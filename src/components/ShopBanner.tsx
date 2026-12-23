import { createContext, useContext, useEffect, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Check, Copy, Gift, ShoppingBag, Sparkles } from 'lucide-react';
import { openUrl } from '@tauri-apps/plugin-opener';
import { writeText } from '@tauri-apps/plugin-clipboard-manager';
import { useTranslation } from 'react-i18next';

export const ShopVisibility = createContext(false);

const shopUrl = 'https://wzyp.cn/shop/linxi';
const shopGroupNumber = '547602750';

function openShop(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  void openUrl(shopUrl).catch(() => window.open(shopUrl, '_blank', 'noopener,noreferrer'));
}

function ShopPromotion() {
  const { t } = useTranslation();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const group = t('settings.general.shopGroup', { number: shopGroupNumber });
  const copyLabel = t(copyStatus === 'copied' ? 'common.copied' : copyStatus === 'failed' ? 'common.shared.export.copyFailed' : 'common.copy');

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  async function copyGroup() {
    try {
      await writeText(shopGroupNumber).catch(() => navigator.clipboard.writeText(shopGroupNumber));
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }

  return (
    <div className="lin-shop lin-shop--promotion">
      <span className="lin-shop-promotion-ticket" aria-label={`¥5 · ${t('settings.general.shopCoupon')}`}>
        <Sparkles className="lin-shop-ticket-sparkle" size={17} aria-hidden="true" />
        <Gift size={21} strokeWidth={1.8} aria-hidden="true" />
        <strong>¥5</strong>
        <span>{t('settings.general.shopCoupon')}</span>
      </span>
      <span className="lin-shop-promotion-copy">
        <span className="lin-shop-promotion-heading">
          <strong>{t('settings.general.shopLink', 'Lin AI 商城')}</strong>
          <Sparkles size={17} className="lin-shop-heading-sparkle" aria-hidden="true" />
        </span>
        <span className="lin-shop-promotion-business">{t('settings.general.shopPromotion')}</span>
        <button type="button" className="lin-shop-promotion-contact" data-copy-status={copyStatus}
          title={`${copyLabel} · ${group}`} onClick={() => void copyGroup()}>
          <span>{group}</span>
          {copyStatus === 'copied' ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span className="lin-shop-copy-status" aria-live="polite">{copyLabel}</span>
        </button>
      </span>
      <a className="lin-shop-promotion-arrow" href={shopUrl} target="_blank" rel="noopener noreferrer" onClick={openShop}
        title={`${t('settings.general.shopCouponDetails')}\n${group}\n${shopUrl}`}
        aria-label={t('settings.general.shopVisit', 'Visit store')}>
        <span>{t('settings.general.shopVisit', 'Visit store')}</span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </div>
  );
}

export function ShopBanner({ promotion = false }: { promotion?: boolean }) {
  const { t } = useTranslation();
  if (!useContext(ShopVisibility)) return null;
  if (promotion) return <ShopPromotion />;
  return (
    <a className="lin-shop" href={shopUrl} target="_blank" rel="noopener noreferrer" title={shopUrl} onClick={openShop}>
      <ShoppingBag size={15} aria-hidden="true" />
      {t('settings.general.shopLink', 'Lin AI 商城')}
      <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}
