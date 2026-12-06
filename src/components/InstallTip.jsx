import { useState } from 'react';
import { t } from '../lib/i18n';
import { store } from '../lib/helpers';

/* iPhone Safari can't prompt to install, so tell people how: Share → Add to Home Screen.
   Shown only in a Safari tab on iOS (not once installed), until dismissed. */
const isIOS=()=>typeof navigator!=='undefined'&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
const isInstalled=()=>typeof window!=='undefined'&&(window.navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches);

export default function InstallTip(){
  const[hidden,setHidden]=useState(()=>!!store.get('ledger-install-tip-hidden'));
  if(hidden||!isIOS()||isInstalled())return null;
  return(
    <div className="ios-install-tip">
      <div className="ios-install-icon"><img src="./apple-touch-icon.png" alt=""/></div>
      <div className="ios-install-text">
        <div className="ios-install-title">{t('ios.install.title')}</div>
        <div className="ios-install-body">{t('ios.install.body')}</div>
      </div>
      <button type="button" className="ios-install-x" onClick={()=>{store.set('ledger-install-tip-hidden',true);setHidden(true)}} aria-label={t('ios.install.dismiss')}>×</button>
    </div>
  );
}
