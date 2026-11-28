import React, { useEffect, useState } from 'react';

export default function AuthPage({ initialMode = 'admin', initialError = '', onLogin, onRegister }) {
  const [accountType, setAccountType] = useState(initialMode);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setError(initialError), [initialError]);

  function chooseAccountType(type) {
    setAccountType(type);
    setCreatingAccount(false);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');

    if (creatingAccount && password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = creatingAccount
        ? await onRegister({ name, email, password })
        : await onLogin({ accountType, email, password });
      if (!result.ok) setError(result.message || 'Sign in failed. Please try again.');
    } catch (authError) {
      if (authError instanceof Error) {
        setError(authError.message);
      } else {
        throw authError;
      }
    } finally {
      setSubmitting(false);
    }
  }

  const isAdmin = accountType === 'admin';
  const isRegistration = !isAdmin && creatingAccount;

  return <main className="auth-shell">
    <section className="auth-art">
      <div className="brand"><div className="logo">P</div><span>printly</span></div>
      <div className="art-copy">
        <p className="eyebrow">SECURE PRINT DESK</p>
        <h1>Your print queue,<br /><em>under control.</em></h1>
        <p>Sign in to manage printing, notifications, and campus collection.</p>
      </div>
      <div className="paper-stack">
        <div className="sheet back" />
        <div className="sheet mid" />
        <div className="sheet front"><span>PRINT DESK</span><strong>✓</strong><i /><i /><i /></div>
      </div>
      <div className="art-foot"><span>●</span> Lovely Professional University · Printly</div>
    </section>
    <section className="auth-panel">
      <div className="auth-card">
        <div className="mobile-brand brand"><div className="logo">P</div><span>printly</span></div>
        <div className="auth-mode-tabs" aria-label="Account type">
          <button type="button" aria-pressed={isAdmin} className={isAdmin ? 'active' : ''} onClick={() => chooseAccountType('admin')}>Admin</button>
          <button type="button" aria-pressed={!isAdmin} className={!isAdmin ? 'active' : ''} onClick={() => chooseAccountType('user')}>User</button>
        </div>
        <div className="auth-heading">
          <p className="eyebrow">{isAdmin ? 'ADMIN SIGN IN' : isRegistration ? 'CREATE ACCOUNT' : 'USER SIGN IN'}</p>
          <h2>{isRegistration ? 'Create your account.' : 'Welcome back.'}</h2>
          <p>{isAdmin ? 'Sign in with your authorised Printly administrator account.' : 'Use your personal email to access your print dashboard.'}</p>
        </div>
        <div className="auth-benefits" aria-label="Printly benefits"><span>◷ Live queue updates</span><span>✓ Clear pickup status</span><span>▱ Secure order records</span></div>
        {!isAdmin && <div className="auth-account-switch">
          <button type="button" className={!creatingAccount ? 'active' : ''} onClick={() => { setCreatingAccount(false); setError(''); }}>Sign in</button>
          <button type="button" className={creatingAccount ? 'active' : ''} onClick={() => { setCreatingAccount(true); setError(''); }}>Create account</button>
        </div>}
        <form onSubmit={submit} aria-busy={submitting}>
          {isRegistration && <>
            <label htmlFor="account-name">Full name</label>
            <input id="account-name" type="text" value={name} onChange={event => setName(event.target.value)} autoComplete="name" required />
          </>}
          <label htmlFor="account-email">Email address</label>
          <input id="account-email" type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="username" required />
          <label htmlFor="account-password">Password</label>
          <div className="password-wrap">
            <input id="account-password" type={show ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} autoComplete={isRegistration ? 'new-password' : 'current-password'} minLength={isRegistration ? 8 : undefined} required />
            <button type="button" onClick={() => setShow(current => !current)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
          </div>
          {isRegistration && <>
            <label htmlFor="account-confirmation">Confirm password</label>
            <input id="account-confirmation" type={show ? 'text' : 'password'} value={confirmation} onChange={event => setConfirmation(event.target.value)} autoComplete="new-password" minLength={8} required />
            <p className="auth-local-note">Your account is stored securely in the cloud. Passwords are never stored in plain text.</p>
          </>}
          {error && <div className="error" role="alert">{error}</div>}
          <button className="primary auth-button" type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegistration ? 'Create user account' : `Sign in as ${isAdmin ? 'admin' : 'user'}`} <span>→</span>
          </button>
        </form>
        <p className="terms">Lovely Professional University · Printly</p>
      </div>
    </section>
  </main>;
}
