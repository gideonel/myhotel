import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.warn('Cloudinary env vars not set: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET');
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

function bufferToStream(buffer: Buffer) {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

export async function uploadImage(file: any, path: string): Promise<string> {
  // Implement retry logic for transient network/DNS errors (e.g., EAI_AGAIN)
  const maxAttempts = 3;
  const backoff = (attempt: number) => 500 * Math.pow(2, attempt); // 500ms, 1000ms, 2000ms

  // Prepare buffer/stream once
  let buffer: Buffer | null = null;
  if (file?.arrayBuffer) {
    buffer = Buffer.from(await file.arrayBuffer());
  } else if (Buffer.isBuffer(file)) {
    buffer = file;
  } else if (file?.buffer) {
    buffer = file.buffer;
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const url = await new Promise<string>((resolve, reject) => {
        const options: any = { folder: path.replace(/^\/+|\/+$/g, '') };
        const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
          if (error) return reject(error);
          if (!result || !result.secure_url) return reject(new Error('Cloudinary upload failed'));
          resolve(result.secure_url);
        });

        if (buffer) {
          const stream = bufferToStream(buffer);
          stream.pipe(uploadStream as any);
        } else if (file?.stream) {
          (file.stream() as any).pipe(uploadStream as any);
        } else {
          reject(new Error('Unsupported file type for upload'));
        }
      });

      return url;
    } catch (err: any) {
      const isTransient = err && (err.code === 'EAI_AGAIN' || err.code === 'ENOTFOUND' || err.errno === -3001);
      console.error('Cloudinary upload error:', err);
      if (attempt < maxAttempts - 1 && isTransient) {
        const wait = backoff(attempt);
        console.warn(`Transient cloudinary error (attempt ${attempt + 1}), retrying in ${wait}ms...`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Cloudinary upload failed after retries');
}

export async function deleteImage(imageUrl: string): Promise<void> {
  try {
    // Attempt to derive public_id from URL
    let publicId = imageUrl;
    try {
      const url = new URL(imageUrl);
      const parts = url.pathname.split('/upload/');
      if (parts.length > 1) {
        publicId = decodeURIComponent(parts[1]);
        // remove file extension
        const lastDot = publicId.lastIndexOf('.');
        if (lastDot > -1) publicId = publicId.substring(0, lastDot);
      }
    } catch (e) {
      // fallback: use provided string
    }

    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (err) {
    console.error('Cloudinary delete error:', err);
    throw err;
  }
}

export async function uploadRoomImages(files: any[], roomId: string): Promise<string[]> {
  const promises = files.map((file, idx) => {
    const path = `rooms/${roomId}`;
    return uploadImage(file, path);
  });
  return Promise.all(promises);
}
