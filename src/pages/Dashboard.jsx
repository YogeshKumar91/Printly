import React from 'react';
import { Link } from 'react-router-dom';
import OrderCard from '../components/OrderCard';

export default function Dashboard({ orders, onNewOrder }) {
  const activeOrders = orders.filter(order => order.status !== 'Collected');
  const readyOrders = orders.filter(order => order.status === 'Ready to collect');
  const inProgressOrders = orders.filter(order => order.status === 'Queued' || order.status === 'Printing');
  const nextOrder = [...activeOrders].sort((first, second) => (first.readyAt || '').localeCompare(second.readyAt || ''))[0];

  return <div className="content">
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">CAMPUS PRINT HUB · OPEN UNTIL 8:00 PM</p>
        <h2>What are we printing<br />today?</h2>
        <p>Upload your file, choose your finish, and leave the queue to us.</p>
        <button className="dark-btn" onClick={onNewOrder}>Start a new order <span>→</span></button>
      </div>
      <div className="hero-signal"><span className="signal-dot">●</span><div><b>Average wait</b><small>Currently 14 minutes</small></div></div>
      <div className="hero-tags"><span>PDF & DOCX</span><span>Fast pickup</span><span>Live tracking</span></div>
      <div className="hero-studio" aria-hidden="true">
        <div className="studio-halo" /><div className="studio-orbit orbit-a" /><div className="studio-orbit orbit-b" />
        <div className="printer-3d"><div className="printer-lid"><i /><i /></div><div className="printer-body"><span className="printer-light" /><span className="printer-slot" /><div className="printer-tray"><div className="tray-paper"><b>PRINTLY</b><i /><i /><i /></div></div></div><div className="printer-side" /></div>
        <div className="studio-ticket"><span>QUEUE</span><b>LIVE</b><i /></div><div className="studio-spark">✦</div>
      </div>
    </section>

    <section className="stat-grid dashboard-stats" aria-label="Order summary">
      <article><span>▤</span><b>{orders.length}</b><small>Total print orders</small></article>
      <article><span>◷</span><b>{inProgressOrders.length}</b><small>In the print queue</small></article>
      <article><span>✓</span><b>{readyOrders.length}</b><small>Ready for collection</small></article>
    </section>

    <section className="section-head">
      <div><h2>Active orders</h2><p>Follow each job from the queue through to collection.</p></div>
      <Link className="text-link" to="/orders">View all orders →</Link>
    </section>
    {activeOrders.length ? <div className="order-grid">{activeOrders.slice(0, 3).map(order => <OrderCard order={order} key={order.id} />)}{activeOrders.length === 1 && <article className="queue-companion"><div className="queue-companion-top"><span className="companion-orb">✦</span><div><p className="eyebrow">LIVE PICKUP DESK</p><h3>Your order is being watched.</h3></div></div><p>Keep this page open for live status. We’ll show you the moment your document is ready for collection.</p><div className="queue-companion-steps"><span><b>01</b> File received</span><span><b>02</b> Desk preparing</span><span><b>03</b> Pickup update</span></div></article>}</div> : <div className="empty dashboard-empty"><div><b>Your print queue is clear</b><span>Start an order whenever you’re ready; its status will appear here.</span></div><button className="primary" onClick={onNewOrder}>Create a print order →</button></div>}

    <section className="command-center" aria-label="Printly command center">
      <article className="command-primary"><div><p className="eyebrow">NEXT UP</p><h3>{nextOrder ? nextOrder.file : 'Your next print starts here.'}</h3><p>{nextOrder ? `${nextOrder.pages} pages · ${nextOrder.colorMode} · ${nextOrder.binding} binding` : 'Upload a document to see its live production journey.'}</p></div><div className="command-status"><span className={`dot ${nextOrder?.status?.replaceAll(' ', '').toLowerCase() || 'queued'}`}></span><b>{nextOrder?.status || 'No active order'}</b><small>{nextOrder?.eta || 'Ready when you are'}</small></div></article>
      <article className="command-route"><p className="eyebrow">YOUR ORDER JOURNEY</p><div className="journey-steps"><span className="done">1<i>Upload</i></span><span className={inProgressOrders.length ? 'done' : ''}>2<i>Print</i></span><span className={readyOrders.length ? 'done' : ''}>3<i>Collect</i></span></div><p>We keep every stage visible so you can plan your pickup around your day.</p></article>
    </section>

    <section className="service-cards" aria-label="Printing service details">
      <article><span>01 · PREPARE</span><h3>Choose your finish</h3><p>Select page count, colour, binding, and timing before confirming your order.</p></article>
      <article><span>02 · FOLLOW</span><h3>Track the queue</h3><p>See whether your order is queued, printing, or ready to collect.</p></article>
      <article><span>03 · COLLECT</span><h3>Pick up with confidence</h3><p>We’ll mark the order ready and show its latest status in your account.</p></article>
    </section>
    <section className="hub-info-strip" aria-label="Campus print information">
      <article><span>PRINT DESK HOURS</span><b>Monday–Saturday · 9 AM–8 PM</b></article>
      <article><span>ACCEPTED DOCUMENTS</span><b>PDF and DOCX · up to 20 MB</b></article>
      <article><span>COLLECTION</span><b>Check your order status before pickup</b></article>
    </section>
    <section className="content-panel dashboard-guidance" aria-label="Getting started with Printly">
      <div><p className="eyebrow">DESK GUIDE</p><h3>Everything you need before you upload</h3><p>Keep your document final, check its page count, and choose a pickup window that suits your timetable.</p></div>
      <div className="mini-checklist"><span>✓ PDF or DOCX prepared</span><span>✓ Finishing selected</span><span>✓ Status checked before collection</span></div>
    </section>
    <section className="dashboard-feature-grid" aria-label="Why choose Printly">
      <article className="feature-highlight"><span className="feature-mark">✦</span><p className="eyebrow">PRINT WITH CONFIDENCE</p><h3>Every detail, visible before the desk starts.</h3><p>Pricing, finishing, queue status, and pickup progress are all kept in one simple place.</p><Link className="text-link" to="/how-it-works">See how Printly works →</Link></article>
      <article><span className="feature-icon">◫</span><h3>Built for busy days</h3><p>Place a request between classes and track it when you are ready to collect.</p></article>
      <article><span className="feature-icon">✓</span><h3>Clear from start to finish</h3><p>Choose the right print option with simple estimates and timely status updates.</p></article>
    </section>
  </div>;
}
