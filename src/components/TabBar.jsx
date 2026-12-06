import { I } from '../lib/icons';
import { t } from '../lib/i18n';

const TABS=[
  {id:'today',icon:I.Wallet,label:'ios.tab.today'},
  {id:'spending',icon:I.Chart,label:'ios.tab.spending'},
  {id:'history',icon:I.History,label:'ios.tab.history'},
  {id:'savings',icon:I.Target,label:'ios.tab.savings'},
];

/* iOS tab bar: fixed to the bottom, clear of the home indicator. */
export default function TabBar({tab,setTab}){
  return(
    <nav className="ios-tabbar" aria-label="Tabs">
      {TABS.map(x=>{
        const Icon=x.icon;
        return(
          <button key={x.id} type="button" className={`ios-tab ${tab===x.id?'active':''}`} onClick={()=>setTab(x.id)} aria-current={tab===x.id?'page':undefined}>
            <Icon/><span>{t(x.label)}</span>
          </button>
        );
      })}
    </nav>
  );
}
