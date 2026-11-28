import React, { useState } from 'react';

export default function ReportsPage({ orders, isAdmin = false }) {
  const [message, setMessage] = useState('');
  const totalPages = orders.reduce((total, order) => total + Number(order.pages || 0), 0);
  const blackAndWhitePages = orders.filter(order => order.colorMode !== 'Colour').reduce((total, order) => total + Number(order.pages || 0), 0);
  const colourPages = orders.filter(order => order.colorMode === 'Colour').reduce((total, order) => total + Number(order.pages || 0), 0);
  const boundOrders = orders.filter(order => order.binding && order.binding !== 'None').length;
  const revenue = orders.reduce((total, order) => {
    const printRate = order.colorMode === 'Colour' ? 10 : 2;
    const bindingRate = order.binding === 'Spiral' ? 35 : order.binding === 'Stapled' ? 20 : 0;
    return total + (order.estimate ?? order.pages * printRate + bindingRate);
  }, 0);
  const collected = orders.filter(order => order.status === 'Collected').length;
  const ready = orders.filter(order => order.status === 'Ready to collect').length;
  const percent = value => totalPages ? Math.round(value / totalPages * 100) : 0;
  const boundPercent = orders.length ? Math.round(boundOrders / orders.length * 100) : 0;

  return <div className="content">
    <div className="page-heading split">
      <div><p className="eyebrow">{isAdmin ? 'ADMIN WORKSPACE' : 'SHOP INSIGHTS'}</p><h2>Print activity report</h2><p>{isAdmin ? 'Review print volume, order status, and finishing across student orders.' : 'Live totals calculated from the print orders recorded on this device.'}</p></div>
      <button className="outline" onClick={() => setMessage('Report export is not connected yet. Your live order totals are shown below.')}>Export report ↓</button>
    </div>
    {message && <div className="toast">✓ {message}<button onClick={() => setMessage('')}>×</button></div>}
    <section className="stat-grid report-stats">
      <article><span>▱</span><b>{orders.length}</b><small>Orders received</small></article>
      <article><span>₹</span><b>₹{revenue.toFixed(0)}</b><small>Estimated print value</small></article>
      <article><span>▤</span><b>{totalPages}</b><small>Total pages requested</small></article>
    </section>
    <section className="report-insights" aria-label="Order highlights">
      <article><span>Ready for pickup</span><b>{ready} {ready === 1 ? 'order' : 'orders'}</b></article>
      <article><span>Collected</span><b>{collected} {collected === 1 ? 'order' : 'orders'}</b></article>
      <article><span>Orders with binding</span><b>{boundOrders} · {boundPercent}%</b></article>
    </section>
    <section className="report-card">
      <h3>Page and finishing breakdown</h3>
      <p className="report-caption">Page share by print colour; binding is shown as a share of orders.</p>
      <div className="bar-row"><span>B&W pages</span><i><b style={{ width: `${percent(blackAndWhitePages)}%` }} /></i><strong>{percent(blackAndWhitePages)}%</strong></div>
      <div className="bar-row"><span>Colour pages</span><i><b style={{ width: `${percent(colourPages)}%` }} /></i><strong>{percent(colourPages)}%</strong></div>
      <div className="bar-row"><span>Bound orders</span><i><b style={{ width: `${boundPercent}%` }} /></i><strong>{boundPercent}%</strong></div>
      {!orders.length && <div className="page-callout">Your report will fill in automatically as print orders arrive.</div>}
    </section>
    <section className="content-panel report-note" aria-label="About this report">
      <div><p className="eyebrow">REPORT NOTES</p><h3>Live operational snapshot</h3><p>Figures update from orders stored on this device. Estimated value includes printing, binding, and any priority charge.</p></div>
      <div className="report-footnotes"><span>Pricing: B&W ₹2/page</span><span>Colour: ₹10/page</span><span>Spiral binding: ₹35</span></div>
    </section>
  </div>;
}
