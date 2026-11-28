export function formatCountdown(readyAt) {
  if (!readyAt) return null;
  const remaining = new Date(readyAt).getTime() - Date.now();
  if (remaining <= 0) return 'Now';
  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return `${minutes}:${String(seconds).padStart(2, '0')} min`;
}

export function calculateFulfilment(requestedMinutes) {
  const effectiveMinutes = Math.max(30, requestedMinutes);
  const urgencyFee = requestedMinutes <= 20 ? 50 : requestedMinutes <= 30 ? 25 : 0;
  return { effectiveMinutes, urgencyFee, readyAt: new Date(Date.now() + effectiveMinutes * 60000).toISOString() };
}
