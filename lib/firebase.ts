// Firebase configuration and storage utilities
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

export async function uploadImage(file: File, path: string): Promise<string> {
  try {
    // Create storage reference
    const storageRef = ref(storage, path);
    
    // Upload file
    await uploadBytes(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

export async function deleteImage(imageUrl: string): Promise<void> {
  try {
    let path = imageUrl;

    // If a full download URL was stored, extract the storage path
    try {
      const url = new URL(imageUrl);
      const parts = url.pathname.split('/o/');
      if (parts.length > 1) {
        path = decodeURIComponent(parts[1]);
      }
    } catch (e) {
      // Not a full URL, assume path is already provided
    }

    // Get storage reference from path
    const imageRef = ref(storage, path);

    // Delete the file
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
}

export async function uploadRoomImages(files: File[], roomId: string): Promise<string[]> {
  const uploadPromises = files.map((file, index) => {
    const path = `rooms/${roomId}/${Date.now()}-${index}-${file.name}`;
    return uploadImage(file, path);
  });

  return Promise.all(uploadPromises);
}