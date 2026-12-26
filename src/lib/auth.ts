import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "./mongodb";
import { User } from "@/models/User";
import { consumeEmailOtp, passwordBinding } from "./email-otp";
import { canAccessAdminPanel } from "./rbac";
import { rateLimit } from "./http";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        otp: { label: "Email code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || (!credentials?.password && !credentials?.otp)) return null;
        await connectDB();

        const email = String(credentials.email).toLowerCase().trim();
        if (email.length > 254 || String(credentials.password ?? "").length > 100) return null;
        if (!rateLimit("sign-in:" + email, 25, 15 * 60_000)) return null;
        const signedInAt = Date.now();
        const user = await User.findOne({ email }).lean();
        if (!user || !user.isActive) return null;

        const admin = canAccessAdminPanel(user.role);
        const password = typeof credentials.password === "string" ? credentials.password : "";
        const code = typeof credentials.otp === "string" ? credentials.otp : "";
        if (admin || password) {
          if (!password || !await bcrypt.compare(password, user.passwordHash)) return null;
        } else if (!await consumeEmailOtp(email, "LOGIN", code, passwordBinding(user.passwordHash))) {
          return null;
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          signedInAt,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as unknown as { role: string }).role;
        token.signedInAt = (user as { signedInAt?: number }).signedInAt;
      } else if (token.id) {
        await connectDB();
        const current = await User.findById(token.id).select("role isActive passwordChangedAt").lean();
        const signedInAt = typeof token.signedInAt === "number" ? token.signedInAt : (token.iat ?? 0) * 1000;
        if (!current?.isActive || current.role !== token.role || (current.passwordChangedAt?.getTime() ?? 0) > signedInAt) return null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id: string }).id = token.id as string;
        (session.user as unknown as { role: string }).role = token.role as string;
      }
      return session;
    },
  },
});
