// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth/next';
import { authOptions } from '../authConfig';

// Use the App Router-compatible NextAuth handler directly.
// This lets Next.js invoke the handler with the proper internal request/route shape
// and avoids manually calling the handler with a raw Request (which can cause
// errors like: "Cannot destructure property 'nextauth' of 'req.query' as it is undefined").
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
