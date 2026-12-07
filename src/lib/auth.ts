import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "./mongodb";
import { User } from "@/models/User";
import { EmailOtp } from "@/models/EmailOtp";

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
        const user = await User.findOne({ email }).lean();
        if (!user || !user.isActive) return null;

        if (credentials.otp) {
          const otpRecord = await EmailOtp.findOne({
            email,
            purpose: "LOGIN",
            expiresAt: { $gt: new Date() },
          }).sort({ createdAt: -1 });
          if (!otpRecord || otpRecord.attempts >= 5) return null;
          const validOtp = await bcrypt.compare(String(credentials.otp), otpRecord.codeHash);
          if (!validOtp) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            return null;
          }
          await EmailOtp.deleteMany({ email, purpose: "LOGIN" });
        } else {
          const validPassword = await bcrypt.compare(String(credentials.password), user.passwordHash);
          if (!validPassword) return null;
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as unknown as { role: string }).role;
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
