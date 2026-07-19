/**
 * Utility functions to handle Google Drive URLs
 * Converts Google Drive shareable URLs into direct viewing and download URLs.
 */

export const getGoogleDriveFileId = (url: string): string | null => {
  if (!url) return null;
  
  // Match standard file path pattern /file/d/FILE_ID/
  const matchD = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (matchD && matchD[1]) return matchD[1];
  
  // Match query parameter pattern ?id=FILE_ID
  const matchId = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchId && matchId[1]) return matchId[1];
  
  return null;
};

/**
 * Converts a Google Drive link to a direct view image URL (safe for use in <img> tags).
 */
export const resolveImageUrl = (url: string): string => {
  if (!url) return '';
  const fileId = getGoogleDriveFileId(url);
  if (fileId) {
    // High-performance direct CDN link for images hosted on Google Drive using lh3.googleusercontent.com
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }
  return url;
};

/**
 * Converts a Google Drive link to a direct file download/view URL.
 */
export const resolveDownloadUrl = (url: string): string => {
  if (!url) return '';
  const fileId = getGoogleDriveFileId(url);
  if (fileId) {
    return `https://drive.google.com/uc?export=download&id=${fileId}`;
  }
  return url;
};

/**
 * Check if the string is a web URL
 */
export const isWebUrl = (str: string): boolean => {
  if (!str) return false;
  return str.startsWith('http://') || str.startsWith('https://');
};

/**
 * Extracts YouTube Video ID from a YouTube URL
 */
export const getYoutubeId = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

/**
 * Resolves a video thumbnail URL, with automatic fallback to YouTube standard thumbnail
 * if the provided thumbnail is empty or is an invalid Google Drive URL.
 */
export const resolveVideoThumbnail = (thumbnailUrl: string, youtubeUrl: string): string => {
  if (!thumbnailUrl) {
    const ytId = getYoutubeId(youtubeUrl);
    return ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '';
  }

  // If it's a Google Drive URL
  if (thumbnailUrl.includes('drive.google.com')) {
    const fileId = getGoogleDriveFileId(thumbnailUrl);
    if (fileId) {
      return `https://lh3.googleusercontent.com/d/${fileId}`;
    }
    // Google Drive URL but no file ID (e.g., folder or my-drive link). Fallback to YouTube!
    const ytId = getYoutubeId(youtubeUrl);
    if (ytId) {
      return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    }
  }

  // If the thumbnail URL is a maxresdefault link, replace with hqdefault to ensure it is always visible
  if (thumbnailUrl.includes('maxresdefault.jpg')) {
    return thumbnailUrl.replace('maxresdefault.jpg', 'hqdefault.jpg');
  }

  return resolveImageUrl(thumbnailUrl);
};

