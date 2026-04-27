import React, { useEffect, useState } from 'react';
import API from '../../utils/api';

const AV = ['av-blue','av-orange','av-teal','av-purple','av-pink'];
const initials = (f,l) => `${f?.[0]||''}${l?.[0]||''}`.toUpperCase();
const LIMIT = 10;

function EmpModal({ title, initial, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    if (!form.firstName || !form.email) return setErr('First name and email required');
    setSaving(true);
    try { onSave(form); }
    catch(e) { setErr(e.message); setSaving(false); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {err && <div style={{color:'#EF4444',fontSize:12,marginBottom:12}}>{err}</div>}
        {[['First name','firstName','text'],['Last name','lastName','text'],['Email','email','email'],['Location','location','text'],['Preferred Language','preferredLanguage','text']].map(([l,k,t]) => (
          <div className="fg" key={k}>
            <label>{l}</label>
            <input className="fi" type={t} placeholder={l} value={form[k]||''} disabled={k==='email'&&title==='Edit Employee'}
              onChange={e=>set(k,e.target.value)} />
          </div>
        ))}
        {title==='Edit Employee' && (
          <div className="fg">
            <label>Status</label>
            <select className="fi fi-select" value={form.isActive} onChange={e=>set('isActive',e.target.value==='true')}>
              <option value="true">Active</option><option value="false">Inactive</option>
            </select>
          </div>
        )}
        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-dark" onClick={save} disabled={saving}>{saving?'Saving...':'Save'}</button>
        </div>
      </div>
    </div>
  );
}

export default function EmployeesPage() {
  const [emps, setEmps]     = useState([]);
  const [pages, setPages]   = useState(1);
  const [page, setPage]     = useState(1);
  const [loading, setLoad]  = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [menu, setMenu]     = useState(null);
  const [selected, setSelected] = useState([]);

  const fetch = async (p=1) => {
    setLoad(true);
    try {
      const {data} = await API.get(`/employees?page=${p}&limit=${LIMIT}`);
      setEmps(data.employees); setPages(data.pages);
    } catch(e){console.error(e);} finally{setLoad(false);}
  };

  useEffect(() => { fetch(page); }, [page]);

  const addEmp = async (form) => {
    try {
      const {data} = await API.post('/employees', form);
      setEmps(p=>[data,...p]); setShowAdd(false);
    } catch(e) { alert(e.response?.data?.message||'Failed'); }
  };

  const saveEdit = async (form) => {
    try {
      const {data} = await API.put(`/employees/${editEmp._id}`, form);
      setEmps(p=>p.map(e=>e._id===data._id?data:e)); setEditEmp(null);
    } catch(e) { alert('Failed to update'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try { await API.delete(`/employees/${id}`); setEmps(p=>p.filter(e=>e._id!==id)); }
    catch(e) { alert('Delete failed'); }
    setMenu(null);
  };

  const pgNums = () => {
    const nums=[];
    for(let i=1;i<=Math.min(pages,3);i++) nums.push(i);
    if(pages>4) nums.push('...');
    if(pages>6) [8,9,10].forEach(n=>n<=pages&&nums.push(n));
    return nums;
  };

  return (
    <div onClick={()=>setMenu(null)}>
      <div className="bc"><span>Home</span><span>›</span><span>Employees</span></div>
      <div className="ph"><div/><button className="btn btn-outline" onClick={()=>setShowAdd(true)}>Add Employees</button></div>

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr>
            <th style={{width:40}}><input type="checkbox" /></th>
            <th>Name</th><th>Employee ID</th><th>Assigned Leads</th><th>Closed Leads</th><th>Status</th>
            <th style={{width:48}}></th>
          </tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="loading">Loading...</td></tr>
             : emps.length===0 ? <tr><td colSpan={7} className="empty">No employees yet</td></tr>
             : emps.map((e,i)=>(
              <tr key={e._id}>
                <td><input type="checkbox" checked={selected.includes(e._id)}
                  onChange={()=>setSelected(p=>p.includes(e._id)?p.filter(x=>x!==e._id):[...p,e._id])} /></td>
                <td>
                  <div className="emp-cell">
                    <div className={`avatar ${AV[i%AV.length]}`}>{initials(e.firstName,e.lastName)}</div>
                    <div><div className="emp-name">{e.firstName} {e.lastName}</div><div className="emp-email">@{e.email?.split('@')[0]}</div></div>
                  </div>
                </td>
                <td style={{color:'#3358D4',fontWeight:500,fontFamily:'monospace',fontSize:12}}>{e.employeeId||'—'}</td>
                <td>{e.assignedLeadsCount}</td>
                <td>{e.closedLeadsCount}</td>
                <td><span className={`badge ${e.isActive?'badge-green':'badge-red'}`}>{e.isActive?'Active':'Inactive'}</span></td>
                <td>
                  <div className="dot-wrap" onClick={ev=>ev.stopPropagation()}>
                    <button className="dot-btn" onClick={()=>setMenu(menu===e._id?null:e._id)}>⋮</button>
                    {menu===e._id && (
                      <div className="dot-menu">
                        <button className="dot-item" onClick={()=>{setEditEmp(e);setMenu(null);}}>✏️ Edit</button>
                        <button className="dot-item danger" onClick={()=>del(e._id)}>🗑️ Delete</button>
                      </div>
                    )}
                  </div>
                </td>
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

      {showAdd && <EmpModal title="Add New Employee"
        initial={{firstName:'',lastName:'',email:'',location:'',preferredLanguage:'English'}}
        onClose={()=>setShowAdd(false)} onSave={addEmp} />}
      {editEmp && <EmpModal title="Edit Employee"
        initial={{...editEmp}}
        onClose={()=>setEditEmp(null)} onSave={saveEdit} />}
    </div>
  );
}
