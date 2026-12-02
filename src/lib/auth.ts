import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("user");

const ROLES = ["admin", "patient", "doctor", "hospital"] as const;

type Role = (typeof ROLES)[number];

const isRole = (value: unknown): value is Role =>
  typeof value === "string" && (ROLES as readonly string[]).includes(value);

// Readable patient id, similar to the backend doctor id.
// Example: NHIMSPAT2612024821
const makePatientId = () => {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1,
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = Math.floor(1000 + Math.random() * 9000);

  return `NHIMSPAT${stamp}${random}`;
};

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  // Keep "remember me" sessions alive for 30 days and refresh them daily.
  // Without this the default 7-day window forces frequent re-logins.
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  user: {
    additionalFields: {
      role: {
        type: [...ROLES],
        input: false,
        defaultValue: "patient",
      },
      patientId: {
        type: "string",
        input: false,
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = isRole(user.role) ? user.role : "patient";

          return {
            data: {
              ...user,
              role,
              patientId: user.patientId || makePatientId(),
            },
          };
        },
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
