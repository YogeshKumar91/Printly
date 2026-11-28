export async function saveUploadedFile(file, orderId) {
  const query = new URLSearchParams({ orderId, fileName: file.name });
  let response;
  try {
    response = await fetch(`/api/uploads?${query}`, {
      method: 'POST',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file
    });
  } catch {
    throw new Error('The local file service is unavailable. Start the app with npm run dev and try again.');
  }

  const responseBody = await response.text();
  let result = null;
  if (responseBody) {
    try {
      result = JSON.parse(responseBody);
    } catch {
      throw new Error(`The local upload service returned an invalid response (HTTP ${response.status}). Restart the app with npm run dev and try again.`);
    }
  }
  if (!response.ok) throw new Error(result?.error || `The file could not be saved locally (HTTP ${response.status}).`);
  if (!result?.fileName) {
    throw new Error('The local upload service returned an empty response. Restart the app with npm run dev and try again.');
  }
  return result.fileName;
}
