import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      /** The stable Google account id (JWT `sub`); the PII-free per-user key. */
      id?: string;
      /** True when the signed-in account is in OWNER_EMAILS. */
      isOwner?: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    isOwner?: boolean;
  }
}
