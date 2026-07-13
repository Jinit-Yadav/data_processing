import { put, del } from '@vercel/blob';

const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN || '';

export interface UploadImageOptions {
  file: File;
  folder: 'questions' | 'options' | 'solutions' | 'tests';
}

export async function uploadImage({ file, folder }: UploadImageOptions) {
  try {
    if (!BLOB_TOKEN) {
      throw new Error('BLOB_READ_WRITE_TOKEN environment variable is not set');
    }
    
    const timestamp = Date.now();
    const filename = `${folder}/${timestamp}-${file.name}`;

    const blob = await put(filename, file, {
      access: 'private',
      token: BLOB_TOKEN,
    });

    return {
      success: true,
      url: blob.url,
      pathname: blob.pathname,
    };
  } catch (error) {
    console.error('[v0] Blob upload failed:', error);
    return {
      success: false,
      error: 'Failed to upload image',
    };
  }
}

export async function deleteImage(pathname: string) {
  try {
    if (!BLOB_TOKEN) {
      throw new Error('BLOB_READ_WRITE_TOKEN environment variable is not set');
    }
    
    await del(pathname, { token: BLOB_TOKEN });
    return { success: true };
  } catch (error) {
    console.error('[v0] Blob delete failed:', error);
    return {
      success: false,
      error: 'Failed to delete image',
    };
  }
}

export async function uploadImageFromBuffer(
  buffer: Buffer,
  filename: string,
  folder: 'questions' | 'options' | 'solutions' | 'tests'
) {
  try {
    const timestamp = Date.now();
    const blobFilename = `${folder}/${timestamp}-${filename}`;

    const blob = await put(blobFilename, buffer, {
      access: 'private',
      token: BLOB_TOKEN,
      contentType: 'image/jpeg',
    });

    return {
      success: true,
      url: blob.url,
      pathname: blob.pathname,
    };
  } catch (error) {
    console.error('[v0] Blob upload from buffer failed:', error);
    return {
      success: false,
      error: 'Failed to upload image',
    };
  }
}
