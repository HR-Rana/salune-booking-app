import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

function resolveAppUrl(): string {
  const configured = (
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  ).replace(/\/+$/, "");
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured);
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  // On Vercel, ignore localhost values that were copied from a local .env file.
  if (vercelHost && (!configured || isLocal)) return `https://${vercelHost}`;
  return configured || "http://localhost:3000";
}

const appUrl = resolveAppUrl();

const vercelOrigins = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_URL,
]
  .filter(Boolean)
  .map((host) => `https://${host}`);

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME || "saloone";

/**
 * A single MongoClient is reused across requests in the Next.js server
 * runtime. The connection is opened lazily on the first auth request.
 */
const globalForMongo = globalThis as unknown as {
  salonbookMongo?: MongoClient;
};

const mongoClient =
  globalForMongo.salonbookMongo ??
  new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10000 });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.salonbookMongo = mongoClient;
}

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

const socialProviders =
  googleId && googleSecret
    ? {
        google: {
          clientId: googleId,
          clientSecret: googleSecret,
          prompt: "select_account" as const,
        },
      }
    : {};

export const auth = betterAuth({
  appName: "SalonBook",
  baseURL: appUrl,
  secret:
    process.env.BETTER_AUTH_SECRET ||
    "salonbook-development-secret-please-change-in-production-32",
  database: mongodbAdapter(mongoClient.db(dbName), { usePlural: true }),
  trustedOrigins: [
    ...new Set([
      appUrl,
      ...vercelOrigins,
      ...(process.env.TRUSTED_ORIGINS || "")
        .split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean),
    ]),
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders,
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: appUrl,
        audience: appUrl,
        expirationTime: "1h",
      },
      jwks: {
        keyPairConfig: { alg: "EdDSA" },
      },
    }),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
export type AuthUser = AuthSession["user"];
