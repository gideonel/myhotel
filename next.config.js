/** @type {import('next').NextConfig} */
module.exports = {
  images: {
    domains: ['res.cloudinary.com'],
    // When deploying to platforms or CDNs where Next.js' built-in
    // Image Optimization may not be available at runtime during
    // static generation, disable optimization to serve public images
    // directly and avoid 400 errors from the optimizer.
    unoptimized: true,
  },
};
