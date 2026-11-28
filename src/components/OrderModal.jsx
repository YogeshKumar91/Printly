import React, { useMemo, useState } from 'react';
import { calculateFulfilment } from '../utils/time';

export default function OrderModal({ close, submit }) {
  const [pages, setPages] = useState(16);
  const [colour, setColour] = useState('B&W');
  const [binding, setBinding] = useState('None');
  const [file, setFile] = useState(null);
  const [requestedMinutes, setRequestedMinutes] = useState(45);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fulfilment = useMemo(() => calculateFulfilment(requestedMinutes), [requestedMinutes]);
  const printCost = pages * (colour === 'Colour' ? 10 : 2);
  const bindingCost = binding === 'None' ? 0 : binding === 'Spiral' ? 35 : 20;
  const cost = printCost + bindingCost + fulfilment.urgencyFee;

  function chooseFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (selected.size > 20 * 1024 * 1024) return setError('Please choose a file smaller than 20MB.');
    setFile(selected);
    setError('');
  }

  async function placeOrder() {
    if (!file) return setError('Choose a document before placing your order.');
    setSaving(true);
    setError('');
    try {
      await submit({ file: file.name, fileObject: file, pages, colorMode: colour, binding, fileSize: file.size, fileType: file.type || 'document', requestedMinutes, readyAt: fulfilment.readyAt, urgencyFee: fulfilment.urgencyFee, printCost, estimate: cost });
    } catch (submissionError) {
      setError(submissionError.message || 'The file could not be saved locally. No order was placed.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="modal-back" role="dialog" aria-modal="true" aria-label="New print order">
    <div className="modal"><button className="close" onClick={close} aria-label="Close">×</button><p className="eyebrow">NEW PRINT ORDER</p><h2>Set up your print.</h2>
      <label className="upload" htmlFor="print-file"><span>↥</span><b>{file ? 'File selected' : 'Upload your document'}</b><small>{file ? file.name : 'PDF, DOCX, or image · up to 20MB'}</small><input id="print-file" type="file" accept=".pdf,.doc,.docx,image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={chooseFile} aria-label="Choose document or image to print" /></label>
      {error && <div className="error">{error}</div>}
      <div className="form-grid"><label>Pages<input type="number" min="1" value={pages} onChange={e => setPages(Math.max(1, +e.target.value))} /></label><label>Print colour<select value={colour} onChange={e => setColour(e.target.value)}><option value="B&W">B&W — ₹2/page</option><option value="Colour">Colour — ₹10/page</option></select></label><label>Binding<select value={binding} onChange={e => setBinding(e.target.value)}><option>None</option><option>Spiral</option><option>Stapled</option></select></label><label>Needed by<select value={requestedMinutes} onChange={e => setRequestedMinutes(Number(e.target.value))}><option value="45">Standard · 45 min</option><option value="30">Priority · 30 min (+₹25)</option><option value="20">Urgent · 20 min (+₹50)</option></select></label></div>
      <div className="priority-note">⚡ {requestedMinutes === 20 ? 'Urgent request noted. Shop minimum is 30 minutes.' : `Ready in approximately ${fulfilment.effectiveMinutes} minutes.`}</div><div className="estimate"><div><small>ESTIMATED TOTAL</small><b>₹{cost}</b><small>Print ₹{printCost} {fulfilment.urgencyFee ? `+ urgency ₹${fulfilment.urgencyFee}` : ''}</small></div><span>Queue position: <b>#4</b><small> · shop ETA {fulfilment.effectiveMinutes} min</small></span></div><button className="primary place" onClick={placeOrder} disabled={saving}>{saving ? 'Saving file…' : 'Place order'} {!saving && <span>→</span>}</button>
    </div>
  </div>;
}
