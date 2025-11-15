import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface User {
    role?: string;
    id?: string;
    title?: string;
    firstName?: string;
    lastName?: string;
  }

  interface Session {
    user: User & DefaultSession['user'];
  }
}
