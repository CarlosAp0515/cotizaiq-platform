import '@testing-library/jest-dom/vitest';

// Node 26 expone un `localStorage` experimental global que queda indefinido si
// no se inicia con --localstorage-file; en ese caso happy-dom no entrega un
// Storage usable. Solo cubrimos el hueco cuando falta para que las pruebas
// puedan usar el almacenamiento igual que en el navegador (en CI con Node 20/22
// suele existir el real).
function crearStorageEnMemoria(): Storage {
  const datos = new Map<string, string>();
  return {
    get length() {
      return datos.size;
    },
    clear: () => datos.clear(),
    getItem: (clave) => (datos.has(clave) ? (datos.get(clave) ?? null) : null),
    key: (indice) => Array.from(datos.keys())[indice] ?? null,
    removeItem: (clave) => {
      datos.delete(clave);
    },
    setItem: (clave, valor) => {
      datos.set(clave, String(valor));
    },
  };
}

if (typeof window !== 'undefined') {
  let tieneStorage = false;
  try {
    tieneStorage = Boolean(window.localStorage);
  } catch {
    tieneStorage = false;
  }

  if (!tieneStorage) {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: crearStorageEnMemoria(),
    });
  }
}
