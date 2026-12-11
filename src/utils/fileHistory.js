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
    throw new Error('The print upload API is unavailable. Check that the Printly server is running and try again.');
  }

  const responseBody = await response.text();
  let result = null;
  if (responseBody) {
    try {
      result = JSON.parse(responseBody);
    } catch {
      throw new Error(`The print upload API returned an invalid response (HTTP ${response.status}).`);
    }
  }
  if (!response.ok) throw new Error(result?.error || `The print file could not be saved (HTTP ${response.status}).`);
  if (!result?.fileName) {
    throw new Error('The print upload API returned an empty response.');
  }
  return result.fileName;
}
