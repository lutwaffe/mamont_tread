import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
function CodeInput({ onComplete }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const inputs = useRef([]);

  const handleChange = (i, val) => {
    const d = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < 5) inputs.current[i + 1]?.focus();
    if (next.every(Boolean)) onComplete(next.join(''));
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = [...digits];
    pasted.split('').forEach((d, i) => { next[i] = d; });
    setDigits(next);
    const last = Math.min(pasted.length, 5);
    inputs.current[last]?.focus();
    if (pasted.length === 6) onComplete(pasted);
  };

  const clear = () => {
    setDigits(['', '', '', '', '', '']);
    inputs.current[0]?.focus();
  };

  useEffect(() => { inputs.current[0]?.focus(); }, []);

  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '20px 0' }}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          style={{
            width: 44, height: 56,
            textAlign: 'center',
            fontSize: 26, fontWeight: 700,
            fontFamily: 'monospace',
            background: '#1f1f1f',
            border: `2px solid ${d ? '#e4bf2d' : '#3a3a3a'}`,
            borderRadius: 10,
            color: '#e4bf2d',
            outline: 'none',
            caretColor: '#e4bf2d',
            transition: 'border-color 0.15s',
          }}
        />
      ))}
    </div>
  );
}

export default function AuthModal({ onClose }) {
  const [tab, setTab] = useState('login'); // login | register | verify | reset | resetCode | newPassword
  const [form, setForm] = useState({ email: '', password: '', username: '', newPassword: '' });
  const [pendingEmail, setPendingEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const { login } = useAuth();

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
  const clear = () => { setMsg(''); setErr(''); };
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(n => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const handleLogin = async (e) => {
    e.preventDefault(); clear(); setLoading(true);
    try {
      await login({ email: form.email, password: form.password });
      onClose();
    } catch (e) {
      if (e.needsVerification || e.message?.includes('подтверждён')) {
        setPendingEmail(form.email);
        setTab('verify');
        setMsg('Сначала подтвердите email. Код уже был отправлен.');
      } else {
        setErr(e.message);
      }
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault(); clear(); setLoading(true);
    try {
      await authAPI.register({ email: form.email, password: form.password, username: form.username });
      setPendingEmail(form.email);
      setTab('verify');
      setResendTimer(60);
      setMsg('Код отправлен на ' + form.email);
    } catch (e) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  const handleVerifyCode = async (code) => {
    clear(); setLoading(true);
    try {
      await authAPI.verifyEmail(code);
      setMsg('✅ Email подтверждён! Теперь войдите.');
      setTimeout(() => { setTab('login'); setMsg('Email подтверждён — войдите в аккаунт.'); }, 1200);
    } catch (e) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    clear(); setLoading(true);
    try {
      await authAPI.resendCode(pendingEmail);
      setMsg('Новый код отправлен на ' + pendingEmail);
      setResendTimer(60);
    } catch (e) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault(); clear(); setLoading(true);
    try {
      await authAPI.requestPasswordReset(form.email);
      setPendingEmail(form.email);
      setTab('resetCode');
      setResendTimer(60);
      setMsg('Код отправлен на ' + form.email);
    } catch (e) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  const handleResetCode = async (code) => {
    clear();
    setResetCode(code);
    setTab('newPassword');
  };

  const handleNewPassword = async (e) => {
    e.preventDefault(); clear(); setLoading(true);
    try {
      await authAPI.resetPassword({ token: resetCode, password: form.newPassword });
      setMsg('✅ Пароль изменён! Войдите с новым паролем.');
      setTimeout(() => setTab('login'), 1500);
    } catch (e) {
      setErr(e.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <button style={s.close} onClick={onClose}>✕</button>
        {tab === 'login' && (
          <>
            <div style={s.tabs}>
              <button style={{ ...s.tab, ...s.tabActive }}>Вход</button>
              <button style={s.tab} onClick={() => { setTab('register'); clear(); }}>Регистрация</button>
            </div>
            <form onSubmit={handleLogin} style={s.form}>
              <input style={s.input} type="email" placeholder="Email" value={form.email} onChange={e => set('email', e.target.value)} required />
              <input style={s.input} type="password" placeholder="Пароль" value={form.password} onChange={e => set('password', e.target.value)} required />
              {err && <div style={s.err}>{err}</div>}
              {msg && <div style={s.ok}>{msg}</div>}
              <button style={s.btn} type="submit" disabled={loading}>{loading ? 'Вход...' : 'Войти'}</button>
              <button type="button" style={s.link} onClick={() => { setTab('reset'); clear(); }}>Забыли пароль?</button>
              <div style={s.divider}>или</div>
              <a href={`${API_URL}/api/auth/steam`} style={s.steamBtn}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="white" style={{ marginRight: 8, flexShrink: 0 }}><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38l3.05-6.3a3.5 3.5 0 0 1-1.25-.83 3.5 3.5 0 0 1 4.95-4.95 3.5 3.5 0 0 1 .95 3.3l6.1 2.52C23.1 15.95 24 14.07 24 12c0-6.63-5.37-12-12-12z"/></svg>
                Войти через Steam
              </a>
            </form>
          </>
        )}
        {tab === 'register' && (
          <>
            <div style={s.tabs}>
              <button style={s.tab} onClick={() => { setTab('login'); clear(); }}>Вход</button>
              <button style={{ ...s.tab, ...s.tabActive }}>Регистрация</button>
            </div>
            <form onSubmit={handleRegister} style={s.form}>
              <input style={s.input} type="text" placeholder="Имя пользователя" value={form.username} onChange={e => set('username', e.target.value)} required />
              <input style={s.input} type="email" placeholder="Email" value={form.email} onChange={e => set('email', e.target.value)} required />
              <input style={s.input} type="password" placeholder="Пароль (минимум 6 символов)" value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
              {err && <div style={s.err}>{err}</div>}
              {msg && <div style={s.ok}>{msg}</div>}
              <button style={s.btn} type="submit" disabled={loading}>{loading ? '...' : 'Зарегистрироваться'}</button>
            </form>
          </>
        )}
        {tab === 'verify' && (
          <div style={s.form}>
            <div style={s.iconWrap}>✉️</div>
            <h2 style={s.title}>Подтвердите email</h2>
            <p style={s.sub}>Введите 6-значный код из письма, отправленного на<br/><b style={{ color: '#e4bf2d' }}>{pendingEmail}</b></p>
            <CodeInput key={tab} onComplete={handleVerifyCode} />
            {loading && <div style={s.sub}>Проверка...</div>}
            {err && <div style={s.err}>{err}</div>}
            {msg && <div style={s.ok}>{msg}</div>}
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              {resendTimer > 0
                ? <span style={{ color: '#666', fontSize: 13 }}>Отправить повторно через {resendTimer} сек</span>
                : <button type="button" style={s.link} onClick={handleResend} disabled={loading}>Отправить код повторно</button>
              }
            </div>
            <button type="button" style={{ ...s.link, marginTop: 4 }} onClick={() => setTab('login')}>← Назад</button>
          </div>
        )}
        {tab === 'reset' && (
          <form onSubmit={handleRequestReset} style={s.form}>
            <h2 style={s.title}>Сброс пароля</h2>
            <p style={s.sub}>Введите email и мы пришлём 6-значный код</p>
            <input style={s.input} type="email" placeholder="Ваш email" value={form.email} onChange={e => set('email', e.target.value)} required />
            {err && <div style={s.err}>{err}</div>}
            {msg && <div style={s.ok}>{msg}</div>}
            <button style={s.btn} type="submit" disabled={loading}>{loading ? '...' : 'Получить код'}</button>
            <button type="button" style={s.link} onClick={() => { setTab('login'); clear(); }}>← Назад</button>
          </form>
        )}
        {tab === 'resetCode' && (
          <div style={s.form}>
            <div style={s.iconWrap}>🔑</div>
            <h2 style={s.title}>Введите код</h2>
            <p style={s.sub}>Код для сброса пароля отправлен на<br/><b style={{ color: '#e4bf2d' }}>{pendingEmail}</b></p>
            <CodeInput key={tab} onComplete={handleResetCode} />
            {err && <div style={s.err}>{err}</div>}
            {msg && <div style={s.ok}>{msg}</div>}
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              {resendTimer > 0
                ? <span style={{ color: '#666', fontSize: 13 }}>Повтор через {resendTimer} сек</span>
                : <button type="button" style={s.link} onClick={handleRequestReset} disabled={loading}>Отправить повторно</button>
              }
            </div>
          </div>
        )}
        {tab === 'newPassword' && (
          <form onSubmit={handleNewPassword} style={s.form}>
            <h2 style={s.title}>Новый пароль</h2>
            <p style={s.sub}>Придумайте новый пароль для вашего аккаунта</p>
            <input style={s.input} type="password" placeholder="Новый пароль" value={form.newPassword} onChange={e => set('newPassword', e.target.value)} required minLength={6} />
            {err && <div style={s.err}>{err}</div>}
            {msg && <div style={s.ok}>{msg}</div>}
            <button style={s.btn} type="submit" disabled={loading}>{loading ? '...' : 'Сохранить пароль'}</button>
          </form>
        )}
      </div>
    </div>
  );
}

const s = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modal: { background: '#252525', borderRadius: 16, padding: '28px 32px', width: 400, maxWidth: '95vw', position: 'relative', border: '1px solid #333', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' },
  close: { position: 'absolute', top: 14, right: 16, background: 'none', border: 'none', color: '#666', fontSize: 18, cursor: 'pointer', lineHeight: 1 },
  tabs: { display: 'flex', marginBottom: 20, borderBottom: '1px solid #333' },
  tab: { flex: 1, padding: '10px 0', background: 'none', border: 'none', color: '#666', fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 },
  tabActive: { color: '#e4bf2d', borderBottom: '2px solid #e4bf2d' },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  title: { color: '#fff', fontSize: 20, fontWeight: 700, margin: 0 },
  sub: { color: '#888', fontSize: 13, margin: 0, lineHeight: 1.5, textAlign: 'center' },
  iconWrap: { fontSize: 36, textAlign: 'center' },
  input: { background: '#1f1f1f', border: '1px solid #3a3a3a', borderRadius: 8, padding: '11px 14px', color: '#fff', fontSize: 14, fontFamily: 'inherit', outline: 'none' },
  btn: { background: '#e4bf2d', border: 'none', borderRadius: 8, padding: '12px 0', color: '#1f1f1f', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', marginTop: 4 },
  link: { background: 'none', border: 'none', color: '#e4bf2d', fontSize: 13, cursor: 'pointer', textAlign: 'center', fontFamily: 'inherit', textDecoration: 'underline' },
  err: { color: '#ff6b6b', fontSize: 13, textAlign: 'center' },
  ok: { color: '#6bff9e', fontSize: 13, textAlign: 'center' },
  divider: { color: '#444', textAlign: 'center', fontSize: 12, position: 'relative' },
  steamBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1b2838', borderRadius: 8, padding: '11px 0', color: '#fff', fontWeight: 600, fontSize: 14, textDecoration: 'none' },
};
