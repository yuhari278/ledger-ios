import { useState } from 'react';
import { I } from '../lib/icons';
import { CURRENCIES, CAT_GLYPH_PRESETS } from '../lib/constants';
import { fmt } from '../lib/helpers';
import { LANGS, t } from '../lib/i18n';
import { FIREBASE_CONFIGURED } from '../lib/firebase';

/* One collapsible block of the drawer. Every settings group lives behind its own
   button so the drawer reads as a short index instead of a long scroll. */
function Section({ title, desc, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="sec">
      <button type="button" className={`sec-head ${open ? 'open' : ''}`} onClick={() => setOpen(v => !v)} aria-expanded={open}>
        <span className="sec-title">{title}</span>
        <span className={`chevron ${open ? 'open' : ''}`}>▾</span>
      </button>
      {open && (
        <div className="sec-body">
          {desc && <div className="section-desc">{desc}</div>}
          {children}
        </div>
      )}
    </div>
  );
}

/* Shared look for a label + toggle row. */
function ToggleRow({ label, desc, on, onToggle, title }) {
  return (
    <div className="toggle-row">
      <div>
        <div className="toggle-label">{label}</div>
        {desc && <div className="toggle-desc">{desc}</div>}
      </div>
      <button className={`toggle ${on ? 'on' : ''}`} onClick={onToggle} title={title || label} />
    </div>
  );
}

/* Theme / Chart / Categories / Prefs drawer */
export default function CustomizeDrawer({
  drawerTab,setDrawerTab,onClose,
  prefs,persistPrefs,trackMode=false,chooseMode,
  isVideoWallpaper,triggerWallpaperUpload,clearWallpaper,
  theme,activePresetKey,applyPreset,updateColor,updateCatColor,
  allFontOptions,draftFontName,setDraftFontName,addCustomFont,removeCustomFont,
  triggerCardPanelUpload,clearCardPanel,resetCardOrder,
  cats,categories,removeCategory,addCategory,newCatName,setNewCatName,newCatGlyph,setNewCatGlyph,
  heatColors,cur,balancesOn,heroMode,
  showToast,
  authUser,signInGoogle,signOutGoogle,syncError,syncErrorMsg,lastSyncedAt,
  resetTheme,
  requestNotifyPermission,onToggleAppLock,onChangePin,onSetupBiometric,lockSet,biometricReady,
  rateStatus,refreshRate,travelByCurrency=[],endTravel,
}){
  const travel = { active: false, name: '', currency: 'USD', rate: 1, start: '', rateAuto: true, rateUpdatedAt: '', ...(prefs.travel||{}) };
  const setTravel = patch => persistPrefs({ ...prefs, travel: { ...travel, ...patch } });

  return(
    <>
      <div className="drawer-overlay" onClick={onClose}/>
      <div className="drawer">
        <div className="drawer-header">
          <span className="drawer-title">{t('ios.settings')}</span>
          <button className="icon-btn" onClick={onClose}><I.Close/></button>
        </div>
        <div className="drawer-body">
          <div className="drawer-tabs">
            <button className={`drawer-tab ${drawerTab==='prefs'?'active':''}`} onClick={()=>setDrawerTab('prefs')}>{t('tab.prefs')}</button>
            <button className={`drawer-tab ${drawerTab==='cats'?'active':''}`} onClick={()=>setDrawerTab('cats')}>{t('tab.cats')}</button>
            <button className={`drawer-tab ${drawerTab==='travel'?'active':''}`} onClick={()=>setDrawerTab('travel')}>{t('tab.travel')}</button>
          </div>

          {drawerTab==='cats'&&(
            <>
              <Section title={t('drawer.cats.title')} defaultOpen>
                {categories.map(c=>(
                  <div className="cat-manage-row" key={c.id}>
                    <span className="cat-manage-glyph">{c.glyph}</span>
                    <span className="cat-manage-name">{c.label}</span>
                    {categories.length>1&&(
                      <button className="cat-manage-remove" onClick={()=>removeCategory(c.id)} title={t('drawer.remove')}><I.Trash style={{width:13,height:13}}/></button>
                    )}
                  </div>
                ))}
              </Section>
              <Section title={t('drawer.cats.add')}>
                <div style={{display:'flex',gap:8}}>
                  <input className="input" type="text" placeholder={t('drawer.cats.namePlaceholder')} value={newCatName} onChange={e=>setNewCatName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addCategory()} style={{flex:1}}/>
                  <input className="input mono" type="text" placeholder="★" value={newCatGlyph} onChange={e=>setNewCatGlyph(e.target.value)} style={{maxWidth:52,textAlign:'center'}}/>
                  <button className="btn btn-sm" onClick={addCategory}><I.Plus/></button>
                </div>
                <div className="field-label" style={{marginTop:10}}>{t('drawer.cats.symbols')}</div>
                <div className="cat-glyph-grid">
                  {CAT_GLYPH_PRESETS.map(sym=>(
                    <button key={sym} type="button" className={`cat-glyph-swatch ${newCatGlyph===sym?'active':''}`} onClick={()=>setNewCatGlyph(sym)}>{sym}</button>
                  ))}
                </div>
                <div className="section-desc" style={{marginTop:8}}>{t('drawer.cats.desc')}</div>
              </Section>
            </>
          )}

          {drawerTab==='travel'&&(
            <>
              <div className="section-desc">{t('travel.desc')}</div>
              <ToggleRow label={t('travel.toggle')} on={!!travel.active} onToggle={()=>setTravel({active:!travel.active})}/>
              {travel.active&&(
                <>
                  <div className="field-label" style={{marginTop:4}}>{t('travel.tripName')}</div>
                  <input className="input" type="text" placeholder={t('travel.tripNamePlaceholder')} value={travel.name||''}
                    onChange={e=>setTravel({name:e.target.value})}/>
                  <div className="field-label" style={{marginTop:10}}>{t('travel.currency')}</div>
                  <select className="input" value={travel.currency||'USD'} onChange={e=>setTravel({currency:e.target.value})}>
                    {Object.values(CURRENCIES).map(c=><option key={c.code} value={c.code}>{c.symbol} {c.code} — {c.label}</option>)}
                  </select>

                  <div className="field-label" style={{marginTop:10}}>{t('travel.rate')}</div>
                  <input className="input mono" type="number" inputMode="decimal" step="0.000001" min="0"
                    value={travel.rate??1}
                    onChange={e=>setTravel({rate:parseFloat(e.target.value)||0})}/>
                  <div className="section-desc" style={{marginTop:6}}>
                    {t('travel.rateNote',{foreign:CURRENCIES[travel.currency||'USD']?.symbol||travel.currency})}
                  </div>
                  <ToggleRow label={t('travel.rateAuto')} desc={t('travel.rateAutoDesc')}
                    on={travel.rateAuto!==false} onToggle={()=>setTravel({rateAuto:travel.rateAuto===false})}/>
                  <button className="btn btn-secondary btn-block" style={{marginTop:8}}
                    onClick={()=>refreshRate&&refreshRate()} disabled={rateStatus==='loading'}>
                    <I.Zap/> {rateStatus==='loading'?t('travel.rateFetching'):t('travel.refreshRate')}
                  </button>
                  {rateStatus&&rateStatus!=='loading'&&(
                    <div className="section-desc" style={{marginTop:6,color:rateStatus==='error'?'var(--negative)':'var(--text-dim)'}}>
                      {rateStatus==='error'
                        ? t('travel.rateFailed')
                        : (rateStatus.startsWith('ok:')?t('travel.rateAsOf',{date:rateStatus.slice(3)}):t('travel.rateUpdated'))}
                    </div>
                  )}
                  <div className="section-desc" style={{marginTop:6}}>{t('travel.ratePrivacy')}</div>

                  <div className="field-label" style={{marginTop:10}}>{t('setup.startDate')}</div>
                  <input className="input mono" type="date" value={travel.start||''} onChange={e=>setTravel({start:e.target.value})}/>
                  <button className="btn btn-ghost btn-block" style={{marginTop:12}} onClick={()=>endTravel?endTravel():setTravel({active:false})}>{t('travel.end')}</button>
                </>
              )}
              {!travel.active&&(travel.currency&&travel.rate>0?null:(
                <div className="section-desc" style={{marginTop:6,color:'var(--warning)'}}>{t('travel.needsSetup')}</div>
              ))}

              <Section title={t('travel.homeCurrency')} defaultOpen>
                <select className="input" value={cur} onChange={e=>persistPrefs({...prefs,currency:e.target.value})}>
                  {Object.values(CURRENCIES).map(c=><option key={c.code} value={c.code}>{c.symbol} {c.code} — {c.label}</option>)}
                </select>
                <div className="section-desc" style={{marginTop:8}}>{t('travel.homeCurrencyDesc')}</div>
              </Section>

              <Section title={t('travel.currenciesUsed')}>
                <div className="section-desc">{t('travel.currenciesUsedDesc')}</div>
                {(travelByCurrency||[]).length===0&&<div className="section-desc">{t('travel.noCurrencies')}</div>}
                {(travelByCurrency||[]).map(r=>(
                  <div className="travel-currency-row" key={r.code}>
                    <span className="mono travel-currency-code">{r.code}</span>
                    <span className="mono travel-currency-foreign">{fmt(r.foreign,r.code)}</span>
                    <span className="mono travel-currency-home">≈ {fmt(r.home,cur)}</span>
                    <span className="travel-currency-count">{r.count} {r.count===1?t('travel.entry'):t('travel.entries')}</span>
                  </div>
                ))}
              </Section>
            </>
          )}

          {drawerTab==='prefs'&&(
            <>
              <Section title={t('mode.question')} defaultOpen>
                <div className="drawer-tabs ios-segmented" style={{marginBottom:8}}>
                  <button className={`drawer-tab ${!trackMode?'active':''}`} onClick={()=>chooseMode&&chooseMode('budget')}>{t('mode.budget')}</button>
                  <button className={`drawer-tab ${trackMode?'active':''}`} onClick={()=>chooseMode&&chooseMode('track')}>{t('mode.track')}</button>
                </div>
                <div className="section-desc">{trackMode?t('mode.trackDesc'):t('mode.budgetDesc')}</div>
              </Section>

              <Section title={t('ios.appearance')} defaultOpen>
                <div className="drawer-tabs ios-segmented" style={{marginBottom:0}}>
                  {['system','light','dark'].map(a=>(
                    <button key={a} className={`drawer-tab ${(prefs.appearance||'system')===a?'active':''}`}
                      onClick={()=>persistPrefs({...prefs,appearance:a})}>{t('ios.appearance.'+a)}</button>
                  ))}
                </div>
              </Section>

              <Section title={t('sec.language')}>
                <div className="field-label" style={{marginBottom:8}}>{t('pref.language')}</div>
                <select className="input" value={prefs.lang||'en'} onChange={e=>persistPrefs({...prefs,lang:e.target.value})}>
                  {LANGS.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}
                </select>
                <div className="section-desc" style={{marginTop:8}}>{t('drawer.prefs.languageDesc')}</div>
              </Section>

              <Section title={t('sec.preferences')} defaultOpen>
                <ToggleRow label={t('pref.compact')} desc={t('pref.compactDesc')}
                  on={!!prefs.compact} onToggle={()=>persistPrefs({...prefs,compact:!prefs.compact})}/>
                <ToggleRow label={t('pref.groupHistory')} desc={t('pref.groupHistoryDesc')}
                  on={!!prefs.groupHistory} onToggle={()=>persistPrefs({...prefs,groupHistory:!prefs.groupHistory})}/>
              </Section>

              {!trackMode&&<Section title={t('sec.balance')}>
                <ToggleRow label={t('pref.balances')} desc={balancesOn?t('pref.balancesOn'):t('pref.balancesOff')}
                  on={balancesOn} onToggle={()=>persistPrefs({...prefs,balancesEnabled:!balancesOn})}/>
                {balancesOn&&(
                  <div style={{marginTop:12}}>
                    <div className="field-label" style={{marginBottom:8}}>{t('pref.heroShows')}</div>
                    <div className="drawer-tabs">
                      <button className={`drawer-tab ${heroMode==='daily'?'active':''}`} onClick={()=>persistPrefs({...prefs,heroMode:'daily'})}>{t('pref.heroDaily')}</button>
                      <button className={`drawer-tab ${heroMode==='balance'?'active':''}`} onClick={()=>persistPrefs({...prefs,heroMode:'balance'})}>{t('pref.heroBalance')}</button>
                    </div>
                  </div>
                )}
              </Section>}

              <Section title={t('sec.alerts')}>
                <ToggleRow label={t('pref.budgetAlerts')} desc={t('pref.budgetAlertsDesc')}
                  on={prefs.budgetAlerts!==false} onToggle={()=>persistPrefs({...prefs,budgetAlerts:prefs.budgetAlerts===false})}/>
                <button className="btn btn-ghost btn-block" style={{marginTop:8}} onClick={requestNotifyPermission}>{t('pref.enableNotifications')}</button>
                <div className="section-desc" style={{marginTop:8}}>{t('drawer.prefs.alertsDesc')}</div>
              </Section>

              <Section title={t('sec.appLock')}>
                <ToggleRow label={t('sec.appLock')} desc={t('drawer.prefs.lockDesc')}
                  on={!!prefs.appLock} onToggle={onToggleAppLock}/>
                {prefs.appLock&&(
                  <>
                    {!lockSet&&<div className="section-desc" style={{marginTop:4,color:'var(--warning)'}}>{t('drawer.prefs.lockNoPin')}</div>}
                    <div className="backup-grid" style={{marginTop:8}}>
                      <button className="btn btn-secondary" onClick={onChangePin}>{lockSet?t('drawer.prefs.lockChangePin'):t('drawer.prefs.lockSetPin')}</button>
                      {biometricReady&&<button className="btn btn-ghost" onClick={onSetupBiometric}>{t('drawer.prefs.lockAddDevice')}</button>}
                    </div>
                  </>
                )}
              </Section>

              <Section title={t('sec.cloudSync')}>
                {FIREBASE_CONFIGURED?(
                  <>
                    {authUser?(
                      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
                        {authUser.photo
                          ? <img src={authUser.photo} alt="" style={{width:36,height:36,borderRadius:'50%',flexShrink:0}}/>
                          : <div className="brand-mark" style={{width:36,height:36}}>{authUser.name?authUser.name[0].toUpperCase():'G'}</div>
                        }
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{fontSize:13,fontWeight:600,color:'var(--text)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{authUser.name||authUser.email||t('drawer.prefs.syncSignedIn')}</div>
                          <div style={{fontSize:11.5,color:syncError?'var(--negative)':'var(--text-muted)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                            {syncError?(syncErrorMsg||t('drawer.prefs.syncError')):(authUser.email||'')}
                          </div>
                          {!syncError&&authUser.uid&&(
                            <div style={{fontSize:10,color:'var(--text-muted)',marginTop:1,fontFamily:'var(--font-mono,monospace)'}}>{t('drawer.prefs.syncAccountId',{id:String(authUser.uid).slice(0,8)})}</div>
                          )}
                          {syncError&&syncErrorMsg&&(
                            <div style={{fontSize:10.5,color:'var(--negative)',marginTop:2,wordBreak:'break-word'}}>{syncErrorMsg}</div>
                          )}
                          {!syncError&&lastSyncedAt>0&&(
                            <div style={{fontSize:10.5,color:'var(--text-muted)',marginTop:2}}>{t('drawer.prefs.syncLastSynced',{time:new Date(lastSyncedAt).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})})}</div>
                          )}
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={signOutGoogle}>{t('drawer.prefs.syncSignOut')}</button>
                      </div>
                    ):(
                      <button className="btn btn-secondary btn-block" onClick={signInGoogle}><I.Cloud style={{width:14,height:14}}/> {t('drawer.prefs.syncSignIn')}</button>
                    )}
                    <div className="section-desc" style={{marginTop:8}}>
                      {authUser
                        ? t('drawer.prefs.syncDescIn')
                        : t('drawer.prefs.syncDescOut')}
                    </div>
                  </>
                ):(
                  <div className="section-desc">
                    {t('drawer.prefs.syncFbBefore')}<span className="mono">FIREBASE_CONFIG</span>{t('drawer.prefs.syncFbAfter')}
                  </div>
                )}
              </Section>

            </>
          )}
        </div>
      </div>
    </>
  );
}
