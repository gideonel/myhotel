// lib/getImageSrc.ts
export const getImageSrc = (image?: string): string => {
  if (!image) return "/placeholder.png"; // ✅ fallback image

  // ✅ If it's already a full URL or local preview (data/blob)
  if (
    image.startsWith("http") ||
    image.startsWith("data:") ||
    image.startsWith("blob:")
  ) {
    return image;
  }

  // ✅ Normalize internal upload paths
  const cleaned = image.replace(/^\/+/, "").replace(/^uploads\//, "");

  // ✅ Serve from Next.js API route
  return `/api/uploads/${cleaned}`;
};
