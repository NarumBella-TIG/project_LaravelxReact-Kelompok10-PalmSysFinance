const DB_NAME = 'palmsys-offline';
const STORE_NAME = 'pending_actions';
const DB_VERSION = 1;

function openDb() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function runRequest(mode, makeRequest) {
    const db = await openDb();
    const store = db.transaction(STORE_NAME, mode).objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
        const request = makeRequest(store);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export function enqueue(action) {
    return runRequest('readwrite', (store) => store.put(action));
}

export function getAll() {
    return runRequest('readonly', (store) => store.getAll());
}

export function remove(id) {
    return runRequest('readwrite', (store) => store.delete(id));
}
