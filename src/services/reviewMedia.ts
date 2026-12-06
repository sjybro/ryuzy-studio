function openMediaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('ryuzy-review-media', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('videos');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveReviewVideo(file: File) {
  const key = crypto.randomUUID();
  const database = await openMediaDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction('videos', 'readwrite');
      transaction.objectStore('videos').add(file, key);
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
    return `local-video:${key}`;
  } finally {
    database.close();
  }
}

export async function readReviewVideo(source: string): Promise<Blob> {
  const database = await openMediaDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction('videos').objectStore('videos').get(source.slice('local-video:'.length));
      request.onsuccess = () => {
        if (request.result instanceof Blob) resolve(request.result);
        else reject(new Error('This video is missing from this browser.'));
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}
