import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/api';

export default function SettingsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ firstName:user?.firstName||'', lastName:user?.lastName||'', email:user?.email||'', password:'', confirmPassword:'' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg]       = useState('');
  const [err, setErr]       = useState('');
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    setMsg(''); setErr('');
    if (form.password && form.password !== form.confirmPassword) return setErr('Passwords do not match');
    setSaving(true);
    try {
      await API.put('/settings/profile', { firstName:form.firstName, lastName:form.lastName, password:form.password||undefined, confirmPassword:form.confirmPassword||undefined });
      setMsg('Profile updated!');
      setForm(f=>({...f, password:'', confirmPassword:''}));
    } catch(e) { setErr(e.response?.data?.message||'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="bc"><span>Home</span><span>›</span><span>Settings</span></div>
      <div className="settings-card">
        <div style={{padding:'0 24px',borderBottom:'1px solid #E5E7EB'}}>
          <div className="settings-tab">Edit Profile</div>
        </div>
        <div className="settings-body">
          {msg && <div style={{color:'#22C55E',fontSize:13,marginBottom:12}}>{msg}</div>}
          {err && <div style={{color:'#EF4444',fontSize:13,marginBottom:12}}>{err}</div>}
          {[['First name','firstName','text'],['Last name','lastName','text'],['Email','email','email'],['Password','password','password'],['Confirm Password','confirmPassword','password']].map(([l,k,t])=>(
            <div className="fg" key={k}>
              <label>{l}</label>
              <input className="fi" type={t} value={form[k]} disabled={k==='email'}
                placeholder={t==='password'?'••••••••••••':l}
                onChange={e=>set(k,e.target.value)} />
            </div>
          ))}
        </div>
        <div className="settings-foot">
          <button className="btn btn-outline" onClick={save} disabled={saving}>{saving?'Saving...':'Save'}</button>
        </div>
      </div>
    </div>
  );
}
