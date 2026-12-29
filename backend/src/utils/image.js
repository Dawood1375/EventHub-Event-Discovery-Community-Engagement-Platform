'use strict';

const fs = require('fs/promises');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Check the file's first bytes: the declared MIME type alone can be faked. */
async function isAllowedImage(file) {
  const handle = await fs.open(file.filepath, 'r');
  try {
    const head = Buffer.alloc(12);
    await handle.read(head, 0, 12, 0);
    const hex = head.toString('hex');
    if (file.mimetype === 'image/jpeg') return hex.startsWith('ffd8ff');
    if (file.mimetype === 'image/png') return hex.startsWith('89504e470d0a1a0a');
    if (file.mimetype === 'image/webp') return head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP';
    return false;
  } finally {
    await handle.close();
  }
}

module.exports = { MAX_IMAGE_BYTES, isAllowedImage };
