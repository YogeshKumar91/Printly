import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';

export default function HistoryPage({ orders, profile, isAdmin = false }) {
  const history = useMemo(() => {
    if (isAdmin) return orders;
    const email = profile.email.trim().toLowerCase();
    return orders.filter(order => order.customerEmail?.trim().toLowerCase() === email);
  }, [orders, profile.email, isAdmin]);
  const collectedCount = history.filter(order => order.status === 'Collected').length;
  const activeCount = history.length - collectedCount;
  const readyCount = history.filter(order => order.status === 'Ready to collect').length;

  return <div className="content">
    <div className="page-heading split">
      <div>
        <p className="eyebrow">{isAdmin ? 'ADMIN WORKSPACE' : 'YOUR ACTIVITY'}</p>
        <h2>Print history</h2>
        <p>{isAdmin ? 'All print orders from every student.' : 'Your past and current print orders.'}</p>
      </div>
      {isAdmin && <Link className="outline" to="/admin">Back to admin dashboard</Link>}
    </div>
    <section className="stat-grid history-summary" aria-label="Print history summary">
      <article><span>▤</span><b>{history.length}</b><small>{isAdmin ? 'Orders from all users' : 'Your total orders'}</small></article>
      <article><span>◷</span><b>{activeCount}</b><small>Still in progress</small></article>
      <article><span>✓</span><b>{collectedCount}</b><small>Collected</small></article>
    </section>
    {history.length ? <section className="history-list" aria-label="Print orders">
      {history.map(order => <article className="history-entry" key={order.id}>
        <div className="history-file">
          <b>{order.file}</b>
          <span>{order.id} · {order.pages} pages · {order.colorMode} · {order.binding} binding</span>
          {isAdmin && <small>{order.customerName || 'Unknown student'} · {order.customerEmail || 'No email available'}</small>}
        </div>
        <time>{order.createdAt ? new Date(order.createdAt).toLocaleString() : order.created || 'Date unavailable'}</time>
        <span className={`history-status ${order.status.replaceAll(' ', '').toLowerCase()}`}>{order.status}</span>
      </article>)}
    </section> : <div className="empty">{isAdmin ? 'No print orders have been recorded yet.' : 'You have no print orders yet. Place your first order to start a history.'}{!isAdmin && <div><Link className="primary" to="/dashboard">Start an order →</Link></div>}</div>}
    {!!readyCount && <div className="page-callout">{readyCount} {readyCount === 1 ? 'order is' : 'orders are'} ready to collect. Check the latest status before visiting the print desk.</div>}
    <section className="content-panel history-note" aria-label="History information">
      <div><p className="eyebrow">YOUR RECORD</p><h3>Keep a simple print trail</h3><p>{isAdmin ? 'Use this view to trace every request from submission to collection.' : 'Your history keeps document details and current status together for quick reference.'}</p></div>
      <div className="mini-checklist"><span>Order reference</span><span>Print settings</span><span>Collection status</span></div>
    </section>
  </div>;
}
