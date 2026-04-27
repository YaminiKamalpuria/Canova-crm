import React, { useEffect, useState, useRef } from 'react';
import API from '../../utils/api';

const fmt = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'2-digit',year:'2-digit'}) : '-';
const LIMIT = 10;

/* ── Add Lead Modal ── */
function AddLeadModal({ onClose, onSave }) {
  const [form, setForm] = useState({name:'',email:'',source:'Referral',date:'',location:'',language:'English'});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    if (!form.name||!form.email) return setErr('Name and email required');
    setSaving(true);
    try { const {data}=await API.post('/leads',form); onSave(data); onClose(); }
    catch(e){ setErr(e.response?.data?.message||'Failed'); } finally { setSaving(false); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">Add New Lead</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {err && <div style={{color:'#EF4444',fontSize:12,marginBottom:12}}>{err}</div>}
        {[['Name','name','text'],['Email','email','email'],['Source','source','text'],
          ['Date','date','date'],['Location','location','text'],['Preferred Language','language','text']
        ].map(([l,k,t])=>(
          <div className="fg" key={k}>
            <label>{l}</label>
            <input className="fi" type={t} placeholder={l} value={form[k]} onChange={e=>set(k,e.target.value)} />
          </div>
        ))}
        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-dark" onClick={save} disabled={saving}>{saving?'Saving...':'Save'}</button>
        </div>
      </div>
    </div>
  );
}

/* ── CSV Modal ── */
function CSVModal({ onClose, onDone }) {
  const [file, setFile]         = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pct, setPct]           = useState(0);
  const ref = useRef();

  const drop = e => { e.preventDefault(); setDragging(false); const f=e.dataTransfer.files[0]; if(f?.name.endsWith('.csv')) setFile(f); };

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    const iv = setInterval(()=>setPct(p=>Math.min(p+15,85)),300);
    try {
      const fd=new FormData(); fd.append('file',file);
      await API.post('/leads/upload-csv', fd);
      clearInterval(iv); setPct(100);
      setTimeout(()=>{onDone();onClose();},500);
    } catch(e){ clearInterval(iv); alert(e.response?.data?.message||'Upload failed'); setUploading(false); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <div><div className="modal-title">CSV Upload</div><div style={{fontSize:12,color:'#9CA3AF'}}>Add your documents here</div></div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {!uploading ? (
          <div className={`dropzone${dragging?' over':''}`}
            onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={drop}
            onClick={()=>ref.current?.click()}>
            <div className="dropzone-icon">📄</div>
            <div className="dropzone-text">Drag your file(s) to start uploading</div>
            <div className="dropzone-or">OR</div>
            <button className="browse-btn" onClick={e=>{e.stopPropagation();ref.current?.click();}}>Browse files</button>
            <input ref={ref} type="file" accept=".csv" hidden onChange={e=>setFile(e.target.files[0])} />
            {file && <div className="csv-file" style={{marginTop:12}}><span>{file.name}</span><span>📎</span></div>}
          </div>
        ) : (
          <div className="dropzone" style={{cursor:'default'}}>
            <div style={{fontSize:24,marginBottom:8}}>⏳</div>
            <div style={{fontSize:14,color:'#6B7280'}}>{pct}%</div>
            <div style={{fontSize:13,color:'#9CA3AF'}}>Verifying...</div>
          </div>
        )}
        <div className="csv-file" style={{marginTop:12}}>
          <span style={{color:'#9CA3AF'}}>Sample: Name, Email, Source, Date, Location, Language</span>
        </div>
        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-dark" onClick={upload} disabled={!file||uploading}>
            {uploading?'Uploading...':'Upload →'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Edit Lead Modal (Type + Scheduled Date) ── */
function EditLeadModal({ lead, onClose, onSave }) {
  const [form, setForm] = useState({
    type: lead.type||'-',
    scheduledDate: lead.scheduledDate ? new Date(lead.scheduledDate).toISOString().split('T')[0] : '',
    status: lead.status||'Ongoing',
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const {data} = await API.put(`/leads/${lead._id}`, form);
      onSave(data); onClose();
    } catch(e){ alert('Failed to update'); } finally { setSaving(false); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" style={{maxWidth:360}} onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">Update Lead</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div style={{fontSize:13,color:'#6B7280',marginBottom:16}}>{lead.name} · {lead.email}</div>

        <div className="fg">
          <label>Type</label>
          <select className="fi" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
            {['-','Warm','Cold','Hot'].map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="fg">
          <label>Status</label>
          <select className="fi" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
            {['Ongoing','Closed','Pending'].map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="fg">
          <label>Scheduled Date</label>
          <input className="fi" type="date" value={form.scheduledDate}
            onChange={e=>setForm(f=>({...f,scheduledDate:e.target.value}))} />
        </div>
        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-dark" onClick={save} disabled={saving}>{saving?'Saving...':'Save'}</button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function LeadsPage() {
  const [leads, setLeads]   = useState([]);
  const [pages, setPages]   = useState(1);
  const [page, setPage]     = useState(1);
  const [loading, setLoad]  = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showCSV, setShowCSV] = useState(false);
  const [editLead, setEditLead] = useState(null);

  const fetch = async (p=1) => {
    setLoad(true);
    try {
      const {data} = await API.get(`/leads?page=${p}&limit=${LIMIT}`);
      setLeads(data.leads); setPages(data.pages||1);
    } catch(e){ console.error(e); } finally { setLoad(false); }
  };

  useEffect(()=>{ fetch(page); },[page]);

  const pgNums = () => {
    const nums=[];
    for(let i=1;i<=Math.min(pages,3);i++) nums.push(i);
    if(pages>4) nums.push('...');
    if(pages>6) [8,9,10].forEach(n=>n<=pages&&nums.push(n));
    return nums;
  };

  return (
    <div>
      <div className="bc"><span>Home</span><span>›</span><span>Leads</span></div>
      <div className="ph">
        <div/>
        <div className="ph-actions">
          <button className="btn btn-outline" onClick={()=>setShowAdd(true)}>Add Manually</button>
          <button className="btn btn-outline" onClick={()=>setShowCSV(true)}>Add CSV</button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>No.</th><th>Name</th><th>Email</th><th>Source</th><th>Date</th>
              <th>Location</th><th>Language</th><th>Assigned To</th><th>Status</th><th>Type</th><th>Scheduled Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={11} className="loading">Loading...</td></tr>
            ) : leads.length===0 ? (
              <tr><td colSpan={11} className="empty">No leads found</td></tr>
            ) : leads.map((l,i)=>(
              <tr key={l._id} className="lead-row" onClick={()=>setEditLead(l)}
                style={{cursor:'pointer'}}>
                <td>{(page-1)*LIMIT+i+1}</td>
                <td style={{fontWeight:500}}>{l.name}</td>
                <td>{l.email}</td>
                <td>{l.source}</td>
                <td>{fmt(l.date)}</td>
                <td>{l.location||'-'}</td>
                <td>{l.language}</td>
                <td style={{fontFamily:'monospace',fontSize:11,color:'#6B7280'}}>
                  {l.assignedTo?.employeeId||'-'}
                </td>
                <td>{l.status}</td>
                <td>{l.type}</td>
                <td>{fmt(l.scheduledDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pagination">
          <button className="pg-nav" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>← Previous</button>
          <div className="pg-pages">
            {pgNums().map((n,i)=>n==='...'
              ?<span key={i} className="pg-btn">...</span>
              :<button key={n} className={`pg-btn${page===n?' active':''}`} onClick={()=>setPage(n)}>{n}</button>
            )}
          </div>
          <button className="pg-nav" onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page===pages}>Next →</button>
        </div>
      </div>

      {showAdd && <AddLeadModal onClose={()=>setShowAdd(false)} onSave={l=>{ setLeads(p=>[l,...p]); }} />}
      {showCSV && <CSVModal onClose={()=>setShowCSV(false)} onDone={()=>fetch(1)} />}
      {editLead && (
        <EditLeadModal
          lead={editLead}
          onClose={()=>setEditLead(null)}
          onSave={updated=>setLeads(p=>p.map(l=>l._id===updated._id?updated:l))}
        />
      )}
    </div>
  );
}
