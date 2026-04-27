import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

export default function MobileProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName:user?.firstName||'', lastName:user?.lastName||'', email:user?.email||'', password:'', confirmPassword:'' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    if (form.password && form.password!==form.confirmPassword) return setMsg('Passwords do not match');
    setSaving(true);
    try {
      await API.put('/settings/profile', { firstName:form.firstName, lastName:form.lastName, password:form.password||undefined, confirmPassword:form.confirmPassword||undefined });
      setMsg('Saved!'); setForm(f=>({...f,password:'',confirmPassword:''}));
    } catch(e) { setMsg(e.response?.data?.message||'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="mob-header" style={{paddingBottom:20}}>
        <div className="mob-logo">Canova<span>CRM</span></div>
        <div className="mob-back">‹ Profile</div>
      </div>
      <div className="mob-content">
        {msg && <div style={{background:msg==='Saved!'?'#F0FDF4':'#FEF2F2',color:msg==='Saved!'?'#22C55E':'#EF4444',padding:'10px 14px',borderRadius:8,fontSize:13,marginBottom:16}}>{msg}</div>}
        {[['First name','firstName','text'],['Last name','lastName','text'],['Email','email','email',true],['Password','password','password'],['Confirm Password','confirmPassword','password']].map(([l,k,t,dis])=>(
          <div className="prof-group" key={k}>
            <label className="prof-label">{l}</label>
            <input className="prof-input" type={t} value={form[k]} disabled={dis}
              placeholder={t==='password'?'••••••••••••':l}
              onChange={e=>!dis&&set(k,e.target.value)} />
          </div>
        ))}
        <div className="prof-btns">
          <button className="prof-save" onClick={save} disabled={saving}>{saving?'Saving...':'Save'}</button>
          <button className="prof-logout" onClick={()=>{logout();navigate('/login');}}>Logout</button>
        </div>
      </div>
    </div>
  );
}
