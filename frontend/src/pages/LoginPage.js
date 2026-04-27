import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode]   = useState('login');
  const [form, setForm]   = useState({ firstName:'', lastName:'', email:'', password:'' });
  const [error, setError] = useState('');
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const switchMode = (m) => { setMode(m); setError(''); setForm({ firstName:'', lastName:'', email:'', password:'' }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email)    return setError('Email is required');
    if (!form.password) return setError('Password is required');
    if (mode === 'register') {
      if (!form.firstName) return setError('First name is required');
      if (!form.lastName)  return setError('Last name is required');
      if (form.password.length < 6) return setError('Password must be at least 6 characters');
    }

    const result = mode === 'login'
      ? await login(form.email, form.password)
      : await register(form.firstName, form.lastName, form.email, form.password);

    if (result.success) navigate('/');
    else setError(result.message);
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-logo">Canova<span>CRM</span></div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <input className="login-input" type="text" placeholder="First name"
                value={form.firstName} onChange={e => set('firstName', e.target.value)} />
              <input className="login-input" type="text" placeholder="Last name"
                value={form.lastName} onChange={e => set('lastName', e.target.value)} />
            </>
          )}
          <input className="login-input" type="email" placeholder="email"
            value={form.email} onChange={e => set('email', e.target.value)} />
          <input className="login-input" type="password" placeholder="password"
            value={form.password} onChange={e => set('password', e.target.value)} />

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="login-links">
          {mode === 'login' ? (
            <>
              <button type="button" onClick={() => switchMode('register')}>Create account</button>
              <button type="button">Forgot password?</button>
            </>
          ) : (
            <button type="button" onClick={() => switchMode('login')}>← Back to login</button>
          )}
        </div>
      </div>
    </div>
  );
}
