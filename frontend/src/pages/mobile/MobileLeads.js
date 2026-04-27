import React, { useEffect, useState } from 'react';
import API from '../../utils/api';

const fmtDate = d => d ? new Date(d).toLocaleDateString('en-US',{month:'long',day:'2-digit',year:'numeric'}) : '-';

// Left bar colors matching Figma: orange, yellow, gray(closed)
const barColor = (status, i) => {
  if (status === 'Closed') return '#E5E7EB';
  return i % 2 === 0 ? '#F97316' : '#FFD600';
};

const circleColor = (status, i) => {
  if (status === 'Closed') return { border: '#D4A57A', color: '#A0785A', bg: 'transparent' };
  if (i % 2 === 0) return { border: '#F97316', color: '#F97316', bg: 'transparent' };
  return { border: '#FFD600', color: '#B8860B', bg: 'transparent' };
};

export default function MobileLeads() {
  const [leads, setLeads]   = useState([]);
  const [loading, setLoad]  = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.get('/leads?limit=20').then(r=>setLeads(r.data.leads)).catch(console.error).finally(()=>setLoad(false));
  }, []);

  const filtered = leads.filter(l =>
    l.name?.toLowerCase().includes(search.toLowerCase()) ||
    l.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="mob-header" style={{paddingBottom:20}}>
        <div className="mob-logo">Canova<span>CRM</span></div>
        <div className="mob-back">‹ Leads</div>
      </div>

      <div className="mob-content">
        {/* Search bar */}
        <div style={{display:'flex',alignItems:'center',gap:8,background:'#F0F0F0',borderRadius:8,padding:'10px 14px',marginBottom:14}}>
          <svg width="16" height="16" fill="none" stroke="#9CA3AF" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input style={{background:'none',border:'none',fontSize:14,color:'#374151',width:'100%',outline:'none'}}
            placeholder="Search" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>

        {loading ? <div className="loading">Loading...</div>
         : filtered.length===0 ? <div className="empty">No leads found</div>
         : filtered.map((l,i)=>{
            const cc = circleColor(l.status, i);
            return (
              <div key={l._id} style={{
                background:'#fff', borderRadius:12, marginBottom:10,
                boxShadow:'0 1px 4px rgba(0,0,0,0.08)',
                display:'flex', overflow:'hidden'
              }}>
                {/* Left colored bar - matches Figma */}
                <div style={{width:4, background: barColor(l.status,i), flexShrink:0}} />

                <div style={{flex:1, padding:'14px 14px 14px 12px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                    <div>
                      <div style={{fontWeight:600,fontSize:14,color:'#111827'}}>{l.name}</div>
                      <div style={{fontSize:12,color:'#6B7280'}}>@{l.email?.split('@')[0]}</div>
                    </div>
                    {/* Status circle */}
                    <div style={{
                      width:52,height:52,borderRadius:'50%',
                      border:`3px solid ${cc.border}`,
                      display:'flex',alignItems:'center',justifyContent:'center',
                      fontSize:9,fontWeight:700,color:cc.color,flexShrink:0
                    }}>
                      {l.status}
                    </div>
                  </div>

                  <div style={{display:'flex',alignItems:'center',gap:8,fontSize:11,color:'#6B7280'}}>
                    <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="4" width="18" height="18" rx="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    <span>{fmtDate(l.date)}</span>
                    <div style={{display:'flex',gap:10,marginLeft:'auto'}}>
                      <span style={{fontSize:14,color:'#9CA3AF'}}>✏️</span>
                      <span style={{fontSize:14,color:'#9CA3AF'}}>🕐</span>
                      <span style={{fontSize:14,color:'#9CA3AF'}}>⌄</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        }
      </div>
    </div>
  );
}
