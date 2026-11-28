import { mkdir, writeFile } from 'node:fs/promises';
import { basename, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE_HISTORY_DIRECTORY = resolve(fileURLToPath(new URL('./file history/', import.meta.url)));
const MAX_FILE_SIZE = 20 * 1024 * 1024;

function respond(response, status, body) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(body));
}

async function uploadMiddleware(request, response, next) {
  if (request.method !== 'POST' || !request.url?.startsWith('/api/uploads')) return next();

  if (request.headers.origin) {
    let originHost;
    try {
      originHost = new URL(request.headers.origin).host;
    } catch {
      return respond(response, 403, { error: 'Uploads must come from this site.' });
    }
    if (originHost !== request.headers.host) {
      return respond(response, 403, { error: 'Uploads must come from this site.' });
    }
  }

  const url = new URL(request.url, 'http://localhost');
  if (url.pathname !== '/api/uploads') return next();

  const orderId = url.searchParams.get('orderId') || '';
  const fileName = url.searchParams.get('fileName') || '';
  if (!orderId || !fileName) return respond(response, 400, { error: 'Order ID and file name are required.' });

  const safeOrderId = orderId.replace(/[^A-Za-z0-9_-]/g, '_');
  const safeFileName = basename(fileName).replace(/[^\w.-]/g, '_').replace(/^\.+/, '').slice(0, 120) || 'upload';
  const storedName = `${safeOrderId}-${Date.now()}-${safeFileName}`;
  const filePath = resolve(FILE_HISTORY_DIRECTORY, storedName);
  if (!filePath.startsWith(`${FILE_HISTORY_DIRECTORY}${sep}`)) {
    return respond(response, 400, { error: 'Invalid file name.' });
  }

  const chunks = [];
  let size = 0;
  let tooLarge = false;
  try {
    for await (const chunk of request) {
      size += chunk.length;
      if (size > MAX_FILE_SIZE) {
        tooLarge = true;
        chunks.length = 0;
      } else if (!tooLarge) {
        chunks.push(chunk);
      }
    }

    if (tooLarge) return respond(response, 413, { error: 'Choose a file smaller than 20MB.' });
    await mkdir(FILE_HISTORY_DIRECTORY, { recursive: true });
    await writeFile(filePath, Buffer.concat(chunks), { flag: 'wx' });
    respond(response, 201, { fileName: storedName });
  } catch (error) {
    console.error('Unable to save uploaded print file:', error);
    respond(response, 500, { error: 'The file could not be saved in the project’s file history folder.' });
  }
}

function localFileHistoryPlugin() {
  return {
    name: 'local-file-history',
    configureServer(server) {
      server.middlewares.use(uploadMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(uploadMiddleware);
    }
  };
}

export default {
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  preview: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  plugins: [localFileHistoryPlugin()]
};
