import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

const fmtTime = d => d ? new Date(d).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}) : '--:-- --';
const fmtDate = d => { if(!d) return '--/--/--'; const dt=new Date(d); return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${String(dt.getFullYear()).slice(-2)}`; };
const greeting = () => { const h=new Date().getHours(); return h<12?'Good Morning':h<17?'Good Afternoon':'Good Evening'; };

export default function MobileHome() {
  const { user } = useAuth();
  const [att, setAtt]     = useState(null);
  const [history, setHist] = useState([]);

  useEffect(() => {
    Promise.all([API.get('/attendance/today'), API.get('/attendance/history')])
      .then(([t,h]) => { setAtt(t.data.attendance); setHist(h.data.records||[]); })
      .catch(console.error);
  }, []);

  const checkToggle = async () => {
    try {
      if (!att?.checkIn || att?.checkOut) { const r=await API.post('/attendance/checkin'); setAtt(r.data.attendance); }
      else { const r=await API.post('/attendance/checkout'); setAtt(r.data.attendance); }
    } catch(e) { alert(e.response?.data?.message||'Error'); }
  };

  const breakToggle = async () => {
    try {
      if (!att?.isOnBreak) { const r=await API.post('/attendance/break-start'); setAtt(r.data.attendance); }
      else { const r=await API.post('/attendance/break-end'); setAtt(r.data.attendance); }
    } catch(e) { alert(e.response?.data?.message||'Error'); }
  };

  const checkState = () => { if(!att?.checkIn) return 'neutral'; return att?.checkOut?'off':'on'; };
  const breakState = () => { if(!att?.checkIn||att?.checkOut) return 'neutral'; return att?.isOnBreak?'off':'on'; };
  const lastBreak  = att?.breaks?.[att.breaks.length-1];

  const breakRows = [];
  history.forEach(r => r.breaks?.forEach(b => breakRows.push({start:b.breakStart,end:b.breakEnd,date:r.date})));

  return (
    <div>
      <div className="mob-header">
        <div className="mob-logo">Canova<span>CRM</span></div>
        <div className="mob-greeting">{greeting()}</div>
        <div className="mob-name">{user?.firstName} {user?.lastName}</div>
      </div>

      <div className="mob-content">
        <div className="mob-section">Timings</div>

        <div className="timing-card">
          <div className="timing-cols">
            <div><div className="timing-label">{att?.checkIn?'Checked-In':'Check in'}</div><div className="timing-val">{fmtTime(att?.checkIn)}</div></div>
            <div><div className="timing-label">Check Out</div><div className="timing-val">{fmtTime(att?.checkOut)}</div></div>
          </div>
          <button className={`toggle ${checkState()}`} onClick={checkToggle} />
        </div>

        <div className="timing-card">
          <div className="timing-cols">
            <div><div className="timing-label">Break</div><div className="timing-val">{fmtTime(lastBreak?.breakStart)}</div></div>
            <div><div className="timing-label">Ended</div><div className="timing-val">{fmtTime(lastBreak?.breakEnd)}</div></div>
          </div>
          <button className={`toggle ${breakState()}`} onClick={breakToggle} disabled={!att?.checkIn||!!att?.checkOut} />
        </div>

        <div className="break-table">
          <div className="break-row hdr"><span>Break</span><span>Ended</span><span>Date</span></div>
          {breakRows.slice(0,5).map((b,i)=>(
            <div key={i} className="break-row">
              <span>{fmtTime(b.start)}</span><span>{b.end?fmtTime(b.end):'--:-- --'}</span><span>{fmtDate(b.date)}</span>
            </div>
          ))}
          {breakRows.length===0 && <div className="break-row"><span style={{color:'#9CA3AF'}}>No breaks yet</span></div>}
        </div>

        <div className="mob-section">Recent Activity</div>
        <div className="activity-box">
          <div className="activity-item" style={{marginBottom:8}}><span className="activity-dot"/><span>You were assigned 3 more new leads – <span style={{color:'#9CA3AF'}}>1 hour ago</span></span></div>
          <div className="activity-item"><span className="activity-dot"/><span>You Closed a deal today – <span style={{color:'#9CA3AF'}}>2 hours ago</span></span></div>
        </div>
      </div>
    </div>
  );
}
