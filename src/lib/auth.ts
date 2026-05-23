import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./db";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    "society-maintenance-secret-key-change-in-production-2026",
);

const COOKIE_NAME = "society_auth_token";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(payload: {
  userId: string;
  role: string;
  societyId: string;
}): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { userId: string; role: string; societyId: string };
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60,
    path: "/",
  });
}

export async function getAuthCookie() {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const token = await getAuthCookie();
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      society: true,
      flat: {
        include: {
          block: true,
        },
      },
    },
  });

  if (!user || !user.isActive) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    societyId: user.societyId,
    society: user.society,
    flat: user.flat,
  };
}

export async function needsSetup(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  if (!user.societyId) return true;
  return false;
}

export function hasPermission(
  userRole: string,
  requiredRoles: string[],
): boolean {
  const roleHierarchy = [
    "MEMBER",
    "COLLECTOR",
    "TREASURER",
    "SOCIETY_ADMIN",
    "SUPER_ADMIN",
  ];
  const userLevel = roleHierarchy.indexOf(userRole);
  const requiredLevel = Math.min(
    ...requiredRoles.map((r) => roleHierarchy.indexOf(r)),
  );
  return userLevel >= requiredLevel;
}
