import "server-only";

export const cookieOptions = {
  httpOnly: true, // page scripts can't read it
  sameSite: "lax",
  secure: Boolean(process.env.VERCEL),
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
} as const;
