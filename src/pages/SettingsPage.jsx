import React, { useState } from 'react';

function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'YG';
}

export default function SettingsPage({ profile, onSaveProfile, onReset, onSignOut }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);

  function update(field, value) { setDraft(current => ({ ...current, [field]: value })); }
  function saveProfile(event) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.email.trim()) return;
    onSaveProfile({ ...draft, name: draft.name.trim(), email: draft.email.trim(), phone: draft.phone.trim() });
    setEditing(false);
    setSaved(true);
  }
  function cancelEdit() { setDraft(profile); setEditing(false); }

  return <div className="content"><div className="page-heading"><p className="eyebrow">ACCOUNT</p><h2>My profile</h2><p>Keep your campus print account details up to date.</p></div><section className="settings-card"><div className="settings-profile"><div className="profile-pic big">{initials(profile.name)}</div><div><h3>{profile.name}</h3><p>{profile.email} · {profile.role}</p></div>{!editing && <button className="outline" onClick={() => { setDraft(profile); setEditing(true); }}>Edit profile</button>}</div>
    {editing ? <form className="profile-form" onSubmit={saveProfile}><label>Full name<input value={draft.name} onChange={event => update('name', event.target.value)} required /></label><label>Email address<input type="email" value={draft.email} onChange={event => update('email', event.target.value)} required /></label><label>Phone number<input type="tel" value={draft.phone} onChange={event => update('phone', event.target.value)} /></label><label>Role<input value={draft.role} onChange={event => update('role', event.target.value)} /></label><div className="profile-form-actions"><button className="outline" type="button" onClick={cancelEdit}>Cancel</button><button className="primary" type="submit">Save changes</button></div></form> : <div className="profile-details"><div><span>Email address</span><b>{profile.email}</b></div><div><span>Phone number</span><b>{profile.phone || 'Not added'}</b></div><div><span>Role</span><b>{profile.role}</b></div></div>}
    <div className="settings-actions"><button className="text-link" onClick={onReset}>Clear order records</button><button className="danger-link" onClick={onSignOut}>Sign out</button></div></section><div className="page-callout"><b>Keep your email current.</b> Order updates and your personal print history are associated with the email address saved in this profile.</div><section className="content-panel settings-note"><div><p className="eyebrow">ACCOUNT CARE</p><h3>Privacy and order continuity</h3><p>Your profile is used to identify your order history and route collection updates. Update it before placing a new request if your campus details change.</p></div><div className="mini-checklist"><span>Profile details saved locally</span><span>Order updates use your email</span><span>Clear records only when needed</span></div></section>{saved && <div className="toast">✓ Your profile changes have been saved.<button onClick={() => setSaved(false)}>×</button></div>}</div>;
}
