import React, { useEffect, useState } from 'react';
import { formatCountdown } from '../utils/time';

const statusProgress = { Queued: 25, Printing: 62, 'Ready to collect': 100, Collected: 100 };

export default function OrderCard({ order, onStatusChange, compact = false }) {
  const [open, setOpen] = useState(false);
  const [, setNow] = useState(Date.now());
  useEffect(() => {
    if (!order.readyAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order.readyAt]);

  const slug = order.status.replaceAll(' ', '').toLowerCase();
  const eta = order.status === 'Ready to collect' ? 'Now' : formatCountdown(order.readyAt) || order.eta;
  const progress = statusProgress[order.status] || 15;

  return <article className={compact ? 'list-order' : 'order-card'}>
    <div className="doc-icon" style={{ background: order.color }}>▱</div>
    <div className={compact ? 'order-main' : 'card-copy'}>
      {!compact && <p className="order-id">{order.id}</p>}
      <h3>{order.file}</h3>
      <p className="order-meta">{compact && `${order.id} · `}{order.pages} pages · A4 · {order.colorMode}{order.urgencyFee ? ' · Priority' : ''}</p>
      <div className="order-progress" aria-label={`${order.status}, ${progress}% through the production journey`}><i><b style={{ width: `${progress}%` }} /></i><span>{order.status === 'Collected' ? 'Complete' : `${progress}% complete`}</span></div>
    </div>
    {compact && <div className="list-status"><span className={`dot ${slug}`}></span>{order.status}</div>}
    {compact && <div className="eta"><small>Estimated</small><b>{eta}</b></div>}
    <button className="more" aria-label={`Open options for ${order.file}`} onClick={() => setOpen(!open)}>•••</button>
    {!compact && <div className="status"><span className={`dot ${slug}`}></span>{order.status}<b>{eta}</b></div>}
    {open && <div className="card-menu"><b>{order.binding} binding</b><span>Ordered at {order.created}</span>{order.readyAt && <span>Ready by {new Date(order.readyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}{onStatusChange && order.status !== 'Collected' && <button onClick={() => { onStatusChange(order.id); setOpen(false); }}>Advance to {order.status === 'Queued' ? 'printing' : order.status === 'Printing' ? 'ready' : 'collected'}</button>}</div>}
  </article>;
}
