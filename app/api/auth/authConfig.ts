import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import type { AuthOptions } from 'next-auth';

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        role: { label: 'Role', type: 'text' }, // optional
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please provide all required fields');
        }

        await connectDB();
        const user = await User.findOne({ email: credentials.email });
        if (!user) throw new Error('No user found');

        // Check lockout
        if (user.lockUntil && user.lockUntil instanceof Date && user.lockUntil.getTime() > Date.now()) {
          throw new Error(`Account locked until ${user.lockUntil.toISOString()}`);
        }

        const isPasswordMatch = await bcrypt.compare(credentials.password, user.password);
        if (!isPasswordMatch) {
          // Increment failed attempts
          try {
            user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
            // Lock account after 5 failed attempts for 1 hour
            if (user.failedLoginAttempts >= 5) {
              user.lockUntil = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
            }
            await user.save();
          } catch (e) {
            console.error('Failed to update failedLoginAttempts', e);
          }
          throw new Error('Invalid password');
        }

        // Successful login: reset counters if needed
        if (user.failedLoginAttempts && user.failedLoginAttempts > 0) {
          user.failedLoginAttempts = 0;
          user.lockUntil = null as any;
          try { await user.save(); } catch (e) { console.error('Failed to reset login counters', e); }
        }

        // Prevent role mismatch
        if (credentials.role && credentials.role !== user.role) {
          throw new Error(`You cannot login as ${credentials.role}`);
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          role: user.role,
          title: user.title,
          firstName: user.firstName,
          lastName: user.lastName,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.title = user.title;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.title = token.title as string;
        session.user.firstName = token.firstName as string;
        session.user.lastName = token.lastName as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
};
