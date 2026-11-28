import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

const links = [
  ['/dashboard', '▦', 'Overview'],
  ['/orders', '□', 'My orders'],
  ['/reports', '↗', 'Daily report'],
  ['/about', 'i', 'About'],
  ['/how-it-works', '?', 'How it works'],
  ['/contact', '@', 'Contact']
];

function ThemeToggle({ theme, onToggleTheme }) {
  const nextTheme = theme === 'light' ? 'dark' : 'light';
  return <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${nextTheme} mode`} aria-pressed={theme === 'dark'}>
    <span className="theme-toggle-icon" key={theme} aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
    <small>{theme === 'light' ? 'Dark mode' : 'Light mode'}</small>
  </button>;
}

export default function Layout({ children, onNewOrder, onSignOut, notifications, onReadNotifications, profile, isAdmin = false, isAdminSignedIn = false, isUserSignedIn = false, theme, onToggleTheme }) {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const adminMode = isAdmin || location.pathname.startsWith('/admin');
  const initials = profile.name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const visibleNotifications = notifications.filter(note => adminMode
    ? note.recipient === 'admin' || !note.recipient
    : note.recipient === profile.email || !note.recipient);

  if (adminMode) return <div className="admin-shell">
    <div className="admin-topbar">
      <Link className="brand" to="/admin"><div className="logo">P</div><span>printly</span></Link>
      <div className="admin-campus"><b>Lovely Professional University</b><small>Campus Print Hub</small></div>
      <nav className="admin-nav">
        <NavLink end to="/admin">Overview</NavLink>
        <NavLink to="/admin/shop">Shop desk</NavLink>
        <NavLink to="/admin/history">Print history</NavLink>
        <NavLink to="/admin/reports">Reports</NavLink>
        <NavLink to="/dashboard">User dashboard</NavLink>
      </nav>
      <div className="admin-header-actions">
        <button className="bell" aria-label="Admin notifications" onClick={() => { setShow(!show); onReadNotifications(); }}>♢{visibleNotifications.some(note => !note.read) && <i />}</button>
        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
        <button className="outline admin-logout" type="button" onClick={onSignOut}>Log out</button>
      </div>
    </div>
    {show && <section className="notification-panel">
      <div><b>Admin notifications</b><button onClick={() => setShow(false)}>×</button></div>
      {visibleNotifications.length ? visibleNotifications.map(note => <article key={note.id}><span className={note.read ? 'read' : ''}>●</span><div><b>{note.title}</b><small>{note.body}</small></div></article>) : <p className="no-notifications">No new notifications.</p>}
    </section>}
    <main className="admin-main">
      <div className="page-atmosphere" aria-hidden="true"><i className="atmo-cube" /><i className="atmo-ring" /><i className="atmo-paper" /><i className="atmo-orb" /></div>
      <div className="admin-page-heading"><p className="eyebrow">FRIDAY, 27 NOVEMBER</p><h1>Admin print desk</h1></div>
      <section className="desk-pulse admin-pulse" aria-label="Print desk status"><div className="pulse-title"><span className="pulse-live">●</span><b>Desk status</b><small>Orders are being monitored in real time</small></div><div><b>9 AM–8 PM</b><small>Today’s service hours</small></div><div><b>PDF · DOCX</b><small>Supported documents</small></div></section>
      {children}
    </main>
    <nav className="admin-mobile-nav">
      <NavLink end to="/admin"><span>▦</span>Overview</NavLink>
      <NavLink to="/admin/shop"><span>◉</span>Shop desk</NavLink>
      <NavLink to="/admin/history"><span>◷</span>Print history</NavLink>
      <NavLink to="/admin/reports"><span>↗</span>Reports</NavLink>
      <NavLink to="/dashboard"><span>⌂</span>User view</NavLink>
    </nav>
  </div>;

  return <div className="app-shell">
    <aside className="sidebar">
      <Link className="brand" to="/dashboard"><div className="logo">P</div><span>printly</span></Link>
      <button className="campus" onClick={() => navigate('/dashboard')}>
        <div className="avatar">LPU</div><div><b>Lovely Professional University</b><small>Campus Print Hub</small></div><span>⌄</span>
      </button>
      <nav>
        {links.map(([to, icon, label]) => <NavLink key={to} to={to}><span className="icon">{icon}</span>{label}</NavLink>)}
        <NavLink to={isAdmin ? '/admin/history' : '/history'}><span className="icon">◷</span>Print history</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <button className="profile" onClick={() => navigate('/settings')}>
          <div className="profile-pic">{initials}</div><div><b>{profile.name}</b><small>{profile.role}</small></div><span>›</span>
        </button>
      </div>
    </aside>
    <main className="main">
      <div className="page-atmosphere" aria-hidden="true"><i className="atmo-cube" /><i className="atmo-ring" /><i className="atmo-paper" /><i className="atmo-orb" /></div>
      <header>
        <div><p className="eyebrow">FRIDAY, 27 NOVEMBER</p><h1>Campus print desk</h1><p className="mobile-subtitle">Your print desk is open until 8:00 PM.</p></div>
        <div className="header-actions">
          <button className="bell" aria-label="Notifications" onClick={() => { setShow(!show); onReadNotifications(); }}>♢{visibleNotifications.some(note => !note.read) && <i />}</button>
          <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
          {isUserSignedIn
            ? <button className="outline user-auth-action" type="button" onClick={onSignOut}>Sign out</button>
            : isAdminSignedIn
              ? <Link className="outline user-auth-action" to="/admin">Admin dashboard</Link>
              : <Link className="outline user-auth-action" to="/login">Sign in</Link>}
          <button className="primary" onClick={onNewOrder}><span>＋</span>New print order</button>
        </div>
      </header>
      {show && <section className="notification-panel">
        <div><b>Notifications</b><button onClick={() => setShow(false)}>×</button></div>
        {visibleNotifications.length ? visibleNotifications.map(note => <article key={note.id}><span className={note.read ? 'read' : ''}>●</span><div><b>{note.title}</b><small>{note.body}</small></div></article>) : <p className="no-notifications">No new notifications.</p>}
      </section>}
      <section className="desk-pulse" aria-label="Campus print service status"><div className="pulse-title"><span className="pulse-live">●</span><b>Campus desk is open</b><small>Average production time is about 14 minutes</small></div><div><b>₹2 / ₹10</b><small>B&W / colour per page</small></div><div><b>Until 8:00 PM</b><small>Monday–Saturday</small></div></section>
      {children}
    </main>
    <nav className="mobile-nav">
      <NavLink to="/dashboard"><span>▦</span>Overview</NavLink>
      <NavLink to="/orders"><span>□</span>Orders</NavLink>
      <button onClick={onNewOrder}><span>＋</span>Order</button>
      <NavLink to="/orders"><span>◉</span>Orders</NavLink>
    </nav>
  </div>;
}
