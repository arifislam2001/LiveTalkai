import { timingSafeEqual } from "node:crypto";

/** কোড ঠিক কিনা যাচাই করে। ACCESS_CODE সেট না থাকলে শুধু ডেভেলপমেন্টে খোলা থাকে। */
export function isAllowed(code: string | null | undefined): boolean {
  const expected = process.env.ACCESS_CODE;

  if (!expected) return process.env.NODE_ENV !== "production";
  if (!code) return false;

  const a = Buffer.from(code);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}