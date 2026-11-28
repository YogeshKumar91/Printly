import React from 'react';
import OrderCard from '../components/OrderCard';

export default function ShopPage({ orders, onAdvance }) {
  const active = orders.filter(order => order.status !== 'Collected');
  const queued = orders.filter(order => order.status === 'Queued').length;
  const printing = orders.filter(order => order.status === 'Printing').length;
  const ready = orders.filter(order => order.status === 'Ready to collect').length;

  return <div className="content">
    <div className="page-heading">
      <p className="eyebrow">SHOP OPERATIONS</p>
      <h2>Campus print desk</h2>
      <p>Move work through the queue and let students know when it is ready.</p>
    </div>
    <section className="stat-grid" aria-label="Production queue summary">
      <article><span>◷</span><b>{queued}</b><small>Waiting in queue</small></article>
      <article><span>▤</span><b>{printing}</b><small>Currently printing</small></article>
      <article><span>✓</span><b>{ready}</b><small>Ready for pickup</small></article>
    </section>
    <section className="shop-workflow" aria-label="Print workflow">
      <article><b>1. Review</b><span>Confirm file, page count, colour, and binding.</span></article>
      <article><b>2. Print</b><span>Advance each queued order as production begins.</span></article>
      <article><b>3. Notify</b><span>Mark completed work ready so the student can collect it.</span></article>
    </section>
    <div className="shop-note"><div><b>Next action: keep the queue moving</b><span>Use each order menu to advance it through processing.</span></div><span>Live queue</span></div>
    <div className="shop-queue">
      {active.length ? active.map(order => <OrderCard order={order} compact onStatusChange={onAdvance} key={order.id} />) : <div className="empty">The production queue is clear. New print orders will appear here.</div>}
    </div>
    <section className="content-panel desk-standards" aria-label="Desk quality checklist">
      <div><p className="eyebrow">QUALITY CHECK</p><h3>A clear handoff, every time</h3><p>Before changing an order to ready, verify the page count, print colour, finish, and order reference.</p></div>
      <div className="mini-checklist"><span>01 · Verify document</span><span>02 · Check finishing</span><span>03 · Send pickup update</span></div>
    </section>
  </div>;
}
