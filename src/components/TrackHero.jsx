import { useMemo } from 'react';
import { t } from '../lib/i18n';
import { addDays, expCats } from '../lib/helpers';

const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

/* "Just track spending" home: what went out today, this week and this month, how the month
   compares with the same point last month, and where the money went. No budget involved. */
export default function TrackHero({expenses,cats,today,MYR}){
  const s=useMemo(()=>{
    const now=new Date(today+'T00:00:00');
    const monthStart=ymd(new Date(now.getFullYear(),now.getMonth(),1));
    const dow=(now.getDay()+6)%7; // Monday-first week
    const weekStart=addDays(today,-dow);
    const lastStart=ymd(new Date(now.getFullYear(),now.getMonth()-1,1));
    /* Same point last month: up to the same day number (or that month's last day). */
    const lastDays=new Date(now.getFullYear(),now.getMonth(),0).getDate();
    const lastSameDay=ymd(new Date(now.getFullYear(),now.getMonth()-1,Math.min(now.getDate(),lastDays)));
    let day=0,week=0,month=0,lastToDate=0,lastWhole=0,count=0;
    const byCat={};
    for(const e of expenses){
      const a=Number(e.amount)||0;if(a<=0)continue;
      const d=e.date;
      if(d===today)day+=a;
      if(d>=weekStart&&d<=today)week+=a;
      if(d>=monthStart&&d<=today){
        month+=a;count++;
        const c=expCats(e)[0]||'other';byCat[c]=(byCat[c]||0)+a;
      }
      if(d>=lastStart&&d<monthStart){lastWhole+=a;if(d<=lastSameDay)lastToDate+=a}
    }
    const top=Object.entries(byCat).sort((a,b)=>b[1]-a[1]).slice(0,4);
    return{day,week,month,lastToDate,lastWhole,count,top,avg:month/now.getDate()};
  },[expenses,today]);

  const diff=s.month-s.lastToDate;
  const catOf=id=>cats.find(c=>c.id===id);
  return(
    <div className="hero track-hero">
      <div className="hero-label">{t('track.thisMonth')}</div>
      <div className="hero-number mono">{MYR(s.month)}</div>
      {s.lastWhole>0&&(
        <div className={`track-compare ${diff>0?'up':'down'}`}>
          {diff>0
            ?t('track.moreThanLast',{amount:MYR(diff)})
            :diff<0?t('track.lessThanLast',{amount:MYR(-diff)}):t('track.sameAsLast')}
        </div>
      )}
      <div className="hero-stats">
        <div><div className="hero-stat-label">{t('track.today')}</div><div className="hero-stat-value mono">{MYR(s.day)}</div></div>
        <div><div className="hero-stat-label">{t('track.thisWeek')}</div><div className="hero-stat-value mono">{MYR(s.week)}</div></div>
        <div><div className="hero-stat-label">{t('track.avgPerDay')}</div><div className="hero-stat-value mono">{MYR(s.avg)}</div></div>
        <div><div className="hero-stat-label">{t('track.lastMonth')}</div><div className="hero-stat-value mono">{MYR(s.lastWhole)}</div></div>
      </div>
      {s.top.length>0&&(
        <div className="track-top">
          <div className="hero-stat-label">{t('track.whereItWent')}</div>
          {s.top.map(([id,amt])=>{
            const c=catOf(id);
            return(
              <div className="track-cat" key={id}>
                <span className="track-cat-name"><span className="cat-dot" style={{background:c?.color}}/>{c?.label||id}</span>
                <span className="track-cat-bar"><span style={{width:`${Math.max(3,amt/s.top[0][1]*100)}%`,background:c?.color}}/></span>
                <span className="mono track-cat-amt">{MYR(amt)}</span>
              </div>
            );
          })}
        </div>
      )}
      {s.count===0&&<div className="hero-stat-note" style={{marginTop:12}}>{t('track.empty')}</div>}
    </div>
  );
}
