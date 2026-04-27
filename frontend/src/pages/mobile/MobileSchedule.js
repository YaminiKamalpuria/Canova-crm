import React, { useEffect, useState } from 'react';
import API from '../../utils/api';

const fmtDate = d => { if(!d) return '--/--/--'; const dt=new Date(d); return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${String(dt.getFullYear()).slice(-2)}`; };

export default function MobileSchedule() {
  const [leads, setLeads]   = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Today');
  const [showFil, setShowFil] = useState(false);

  useEffect(() => { API.get('/leads?limit=10').then(r=>setLeads(r.data.leads)).catch(console.error); }, []);

  const filtered = leads.filter(l => l.name?.toLowerCase().includes(search.toLowerCase()) || l.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{position:'relative'}}>
      <div className="mob-header" style={{paddingBottom:20}}>
        <div className="mob-logo">Canova<span>CRM</span></div>
        <div className="mob-back">‹ Schedule</div>
      </div>

      <div className="mob-content">
        <div className="sch-search">
          <div className="sch-input">
            <svg width="16" height="16" fill="none" stroke="#9CA3AF" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input placeholder="Search" value={search} onChange={e=>setSearch(e.target.value)} />
          </div>
          <button className="sch-filter-btn" onClick={()=>setShowFil(v=>!v)}>
            <svg width="18" height="18" fill="none" stroke="#6B7280" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/>
              <line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/>
              <line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/>
            </svg>
          </button>
        </div>

        {showFil && (
          <div className="filter-drop">
            <div style={{fontWeight:600,fontSize:13,marginBottom:8}}>Filter</div>
            {['Today','All'].map(o=>(
              <div key={o} className={`filter-opt${filter===o?' sel':''}`} onClick={()=>setFilter(o)}>{o}</div>
            ))}
            <button className="filter-save" onClick={()=>setShowFil(false)}>Save</button>
          </div>
        )}

        {filtered.length===0 ? <div className="empty">No schedules found</div>
         : filtered.map((l,i)=>(
          <div key={l._id} className={`sch-card${i===0?' hl':''}`}>
            <div className="sc-top">
              <div><div className="sc-title">{l.source||'Referral'}</div><div className="sc-phone">{l.phone||l.email}</div></div>
              <div><div className="sc-date-lbl">Date</div><div className="sc-date">{fmtDate(l.scheduledDate||l.date)}</div></div>
            </div>
            <div className="sc-bot">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>Call</span>
              <div style={{display:'flex',alignItems:'center',gap:6,marginLeft:8}}>
                <div style={{width:20,height:20,borderRadius:'50%',background:i===0?'rgba(255,255,255,.25)':'#F3F4F6',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700,color:i===0?'#fff':'#6B7280'}}>
                  {l.name?.[0]}
                </div>
                <span>{l.name}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
