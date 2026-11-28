import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminPage({ orders, fileLinks, onMarkReady }) {
  const queue = orders.filter(order => order.status !== 'Collected');
  const queued = queue.filter(order => order.status === 'Queued');
  const printing = queue.filter(order => order.status === 'Printing');
  const ready = queue.filter(order => order.status === 'Ready to collect');
  const collected = orders.filter(order => order.status === 'Collected');

  function downloadUrl(order) {
    if (fileLinks[order.id]) return fileLinks[order.id];
    const contents = `PRINTLY CAMPUS PRINT HUB\n\nDocument: ${order.file}\nOrder: ${order.id}\nPages: ${order.pages}\nColour: ${order.colorMode}\nBinding: ${order.binding}\n\nThis is a generated demo copy. Newly uploaded student files download in their original format.`;
    return `data:text/plain;charset=utf-8,${encodeURIComponent(contents)}`;
  }

  return <div className="content admin-page">
    <div className="page-heading split">
      <div><p className="eyebrow">ADMIN WORKSPACE</p><h2>Print production queue</h2><p>Download incoming documents, print them, and send pickup updates.</p></div>
      <div className="admin-heading-actions"><Link className="outline" to="/admin/history">View all history →</Link><span className="admin-live">● Live desk</span></div>
    </div>
    <section className="admin-summary">
      <div><b>{queue.length}</b><span>Open orders</span></div>
      <div><b>{queue.filter(order => order.fileType).length}</b><span>Files available this session</span></div>
      <div><b>{ready.length}</b><span>Ready for pickup</span></div>
      <div><b>{collected.length}</b><span>Orders collected</span></div>
    </section>
    <section className="admin-workflow" aria-label="Live production flow">
      <div className="admin-workflow-heading">
        <div><p className="eyebrow">LIVE PRODUCTION</p><h3>Order flow</h3></div>
        <div className="admin-quick-links"><Link to="/admin/history">Print history →</Link><Link to="/admin/reports">View reports →</Link></div>
      </div>
      <div className="admin-workflow-steps">
        <article><span className="dot queued"></span><div><b>Queued</b><small>Waiting to start</small></div><strong>{queued.length}</strong></article>
        <article><span className="dot printing"></span><div><b>Printing</b><small>In production</small></div><strong>{printing.length}</strong></article>
        <article><span className="dot readytocollect"></span><div><b>Ready</b><small>Awaiting pickup</small></div><strong>{ready.length}</strong></article>
      </div>
    </section>
    <div className="admin-queue">
      {queue.length ? queue.map(order => <article className="admin-order" key={order.id}>
        <div className="doc-icon" style={{ background: order.color }}>▱</div>
        <div className="admin-file">
          <b>{order.file}</b>
          <span>Uploaded by {order.customerName || 'Unknown student'} · {order.customerEmail || 'No email available'}</span>
          <span>{order.id} · {order.pages} pages · {order.colorMode} · {order.binding} binding</span>
          <small>{order.fileSize ? `${Math.max(1, Math.round(order.fileSize / 1024))} KB · ${order.fileType}` : 'Demo copy available. New student uploads download in their original format.'}</small>
        </div>
        <div className="admin-state"><span className={`dot ${order.status.replaceAll(' ', '').toLowerCase()}`}></span>{order.status}</div>
        <div className="admin-actions">
          <a className="outline" href={downloadUrl(order)} download={order.file}>Download file ↓</a>
          {order.status !== 'Ready to collect' && <button className="primary" onClick={() => onMarkReady(order.id)}>Print & notify</button>}
          {order.status === 'Ready to collect' && <span className="ready-badge">✓ Student notified</span>}
        </div>
      </article>) : <div className="empty admin-empty"><b>No open print orders</b><span>New student uploads will appear here with their file and account details.</span><Link className="text-link" to="/admin/history">Review completed orders →</Link></div>}
    </div>
    <div className="page-callout"><b>Production reminder:</b> verify the selected finish and page count before printing. Mark the order ready when it is available for pickup.</div>
    <section className="content-panel admin-desk-note" aria-label="Print desk protocol">
      <div><p className="eyebrow">DESK PROTOCOL</p><h3>Deliver a reliable pickup experience</h3><p>Keep each order reference with the finished document and mark it ready only after its print settings have been checked.</p></div>
      <div className="mini-checklist"><span>Verify page count</span><span>Match finishing choice</span><span>Notify when ready</span></div>
    </section>
  </div>;
}
