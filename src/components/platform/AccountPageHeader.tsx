import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ShopBanner } from '../ShopBanner';
import { ManualHelpIconButton } from '../ManualHelpIconButton';
import { useModernAccounts } from './AccountAppearance';
import { replayGuide, type GuidePlatform } from '../account-guide/model';

interface Props {
  children: ReactNode;
  title?: string;
  onOpenManual?: () => void;
  version?: ReactNode;
  navigationClass?: string;
  guidePlatform?: GuidePlatform;
  onPrepareGuide?: () => void;
}

export function AccountPageHeader({ children, title, version, onOpenManual, navigationClass = '', guidePlatform, onPrepareGuide }: Props) {
  const { t } = useTranslation();
  const modern = useModernAccounts();
  const content = (
    <>
      <div className="page-top-strip">
        <div className="page-top-strip-left">
          <h1 className="page-top-strip-label">{title ?? t('settings.general.accountManagement', 'Account')}</h1>
          <ManualHelpIconButton book className="platform-header-help" guideId={guidePlatform}
            label={guidePlatform ? t('accountGuide.title') : undefined}
            onClick={guidePlatform ? () => { onPrepareGuide?.(); replayGuide(guidePlatform); } : onOpenManual} />
        </div>
        <ShopBanner promotion />
        <div className="page-top-strip-right">{version}<ShopBanner /></div>
      </div>
      <div className={`page-tabs-row page-tabs-center page-tabs-row-with-leading ${navigationClass}`.trim()}>
        {children}
      </div>
    </>
  );
  return <header className={`account-page-header${modern ? '' : ' is-classic'}`}>{content}</header>;
}
