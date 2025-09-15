import { supabase } from './supabase';

export interface UploadResult {
  data: { path: string } | null;
  error: Error | null;
}

/**
 * Upload a profile picture to Supabase Storage
 */
export const uploadAvatar = async (file: File, userId: string): Promise<UploadResult> => {
  try {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Please upload a JPEG, PNG, GIF, or WebP image.');
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new Error('File size too large. Please upload an image smaller than 5MB.');
    }

    // Create a unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    // Upload the file
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true, // This will overwrite existing files
      });

    if (error) {
      throw error;
    }

    // Get the public URL
    const { data: urlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return {
      data: { path: urlData.publicUrl },
      error: null,
    };
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Failed to upload image'),
    };
  }
};

/**
 * Delete a profile picture from Supabase Storage
 */
export const deleteAvatar = async (userId: string): Promise<{ error: Error | null }> => {
  try {
    const filePath = `${userId}/${userId}.*`; // Match any extension
    
    // List files in the user's folder
    const { data: files, error: listError } = await supabase.storage
      .from('avatars')
      .list(userId);

    if (listError) {
      throw listError;
    }

    // Delete all files in the user's folder
    if (files && files.length > 0) {
      const fileNames = files.map(file => `${userId}/${file.name}`);
      const { error: deleteError } = await supabase.storage
        .from('avatars')
        .remove(fileNames);

      if (deleteError) {
        throw deleteError;
      }
    }

    return { error: null };
  } catch (error) {
    console.error('Error deleting avatar:', error);
    return {
      error: error instanceof Error ? error : new Error('Failed to delete image'),
    };
  }
};

/**
 * Get the public URL for a user's avatar
 */
export const getAvatarUrl = (userId: string, fileName?: string): string => {
  const filePath = fileName ? `${userId}/${fileName}` : `${userId}/${userId}.jpg`;
  const { data } = supabase.storage
    .from('avatars')
    .getPublicUrl(filePath);
  
  return data.publicUrl;
};
