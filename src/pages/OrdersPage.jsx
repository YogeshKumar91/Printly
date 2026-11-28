import React, { useMemo, useState } from 'react';
import OrderCard from '../components/OrderCard';

export default function OrdersPage({ orders }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const shown = useMemo(() => orders.filter(order =>
    (filter === 'All' || order.status === filter) &&
    order.file.toLowerCase().includes(query.toLowerCase())
  ), [orders, filter, query]);
  const activeCount = orders.filter(order => order.status !== 'Collected').length;
  const readyCount = orders.filter(order => order.status === 'Ready to collect').length;
  const collectedCount = orders.filter(order => order.status === 'Collected').length;

  return <div className="content">
    <div className="page-heading">
      <p className="eyebrow">YOUR ACTIVITY</p>
      <h2>My print orders</h2>
      <p>Search, track, and collect your documents.</p>
    </div>
    <section className="stat-grid" aria-label="Order status summary">
      <article><span>◷</span><b>{activeCount}</b><small>Active orders</small></article>
      <article><span>✓</span><b>{readyCount}</b><small>Ready to collect</small></article>
      <article><span>▣</span><b>{collectedCount}</b><small>Collected orders</small></article>
    </section>
    <section className="orders-toolbar">
      <div className="search">⌕ <input aria-label="Search orders by file name" placeholder="Search your orders" value={query} onChange={event => setQuery(event.target.value)} /></div>
      <select className="filter" aria-label="Filter by order status" value={filter} onChange={event => setFilter(event.target.value)}>
        <option>All</option><option>Queued</option><option>Printing</option><option>Ready to collect</option><option>Collected</option>
      </select>
    </section>
    <div className="filter-pills" aria-label="Quick status filters">
      {['All', 'Queued', 'Printing', 'Ready to collect', 'Collected'].map(status => <button key={status} type="button" className={filter === status ? 'active' : ''} onClick={() => setFilter(status)}>{status}{status === 'Ready to collect' && readyCount ? <b>{readyCount}</b> : null}</button>)}
    </div>
    <div className="orders-list">
      {shown.length ? shown.map(order => <OrderCard order={order} compact key={order.id} />) : <div className="empty">
        {orders.length ? 'No orders match your search or status filter.' : 'No print orders yet. Your new orders will appear here as soon as you place them.'}
      </div>}
    </div>
    <div className="page-callout"><b>Pickup tip:</b> Check the status before heading to the print desk. Orders marked “Ready to collect” are waiting at the campus hub.</div>
    <section className="content-panel order-help" aria-label="Order help">
      <div><p className="eyebrow">ORDER SUPPORT</p><h3>Need to make a change?</h3><p>Once a job enters printing, finishing choices and page counts may no longer be editable. Contact the desk with your order number for help.</p></div>
      <div className="support-facts"><span><b>Queued</b>Changes are easiest</span><span><b>Printing</b>Production is underway</span><span><b>Ready</b>Bring your order number</span></div>
    </section>
  </div>;
}
