import { I } from '../lib/icons';
import { t } from '../lib/i18n';

/* iOS-style navigation bar: a large title that shrinks into a translucent bar on scroll. */
export default function TopBar({scrolled,title,onSettings}){
  return(
    <div className={`topbar ios-nav ${scrolled?'scrolled':''}`}>
      <div className="topbar-inner">
        <div className="ios-nav-title">{title}</div>
        <button className="ios-nav-btn" onClick={onSettings} title={t('ios.settings')} aria-label={t('ios.settings')}>
          <I.Settings/>
        </button>
      </div>
    </div>
  );
}
