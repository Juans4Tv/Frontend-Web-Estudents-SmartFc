const DEFAULT_BASE_URL = 'http://45.231.184.246:3000';

function isIpAddress(value) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(value);
}

function getBaseUrl() {
  return DEFAULT_BASE_URL;
}

function getServerIP() {
  const ip = new URL(DEFAULT_BASE_URL).hostname;
  return ip;
}

function setServerIP() {
  console.warn('[Config] La IP del servidor es fija y no se puede cambiar en tiempo de ejecución.');
}

function clearServerIP() {
  console.warn('[Config] La IP del servidor es fija y no se puede eliminar.');
}

async function testConnection(ip) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  const protocol = isIpAddress(ip) ? 'http:' : (window.location.protocol === 'https:' ? 'https:' : 'http:');
  const port = isIpAddress(ip) ? ':3000' : '';
  try {
    const response = await fetch(`${protocol}//${ip}${port}/prueba`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (response.ok) {
      return { ok: true, message: 'Conexión exitosa con el servidor' };
    }
    const text = await response.text();
    console.error(`[Config] Servidor respondió con estado ${response.status}: ${text}`);
    return { ok: false, message: `El servidor respondió con error (HTTP ${response.status})` };
  } catch (error) {
    clearTimeout(timeout);
    if (error.name === 'AbortError') {
      console.error(`[Config] Timeout al conectar con ${ip}${port} (5s)`);
      return { ok: false, message: `Tiempo de espera agotado. No se pudo alcanzar ${ip}${port}` };
    }
    console.error(`[Config] Error de conexión con ${ip}${port}:`, error.message);
    return { ok: false, message: `No se pudo conectar a ${ip}${port} - ${error.message}` };
  }
}

function apiRequest(endpoint, options = {}) {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    console.error('[Config] No hay URL de servidor configurada.');
    return Promise.reject(new Error('No hay URL de servidor configurada'));
  }
  const url = `${baseUrl}${endpoint}`;
  console.log(`[API] ${options.method || 'GET'} ${url}`);
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }).then(async (response) => {
    if (!response.ok) {
      const text = await response.text();
      console.error(`[API] Error ${response.status} en ${endpoint}:`, text);
      throw new Error(`Error del servidor (${response.status}): ${text}`);
    }
    return response.json();
  }).catch((error) => {
    console.error(`[API] Fallo en ${endpoint}:`, error.message);
    throw error;
  });
}

export { getBaseUrl, setServerIP, getServerIP, clearServerIP, testConnection, apiRequest };
