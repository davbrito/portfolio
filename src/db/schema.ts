import {
  pgTable,
  text,
  uuid,
  timestamp,
  integer,
  bigint,
  boolean,
  uniqueIndex,
  index,
  foreignKey,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { v7 as uuidv7 } from "uuid";

export const accounts = pgTable(
  "accounts",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ precision: 3 }),
    refreshTokenExpiresAt: timestamp({ precision: 3 }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ precision: 3 })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3 }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "accounts_userId_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    index("accounts_userId_idx").using("btree", table.userId.asc().nullsLast()),
  ],
);

export const Messages = pgTable(
  "Messages",
  {
    // The database has no default for this column: Prisma generated uuid v7
    // client-side, so keep the same behaviour here.
    id: uuid()
      .primaryKey()
      .$defaultFn(() => uuidv7()),
    name: text().notNull(),
    email: text().notNull(),
    subject: text().notNull(),
    message: text().notNull(),
    createdAt: timestamp({ precision: 3 })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    readAt: timestamp({ precision: 3 }),
    profileId: text().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.profileId],
      foreignColumns: [Profile.userId],
      name: "Messages_profileId_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const passkeys = pgTable(
  "passkeys",
  {
    id: text().primaryKey(),
    name: text(),
    publicKey: text().notNull(),
    userId: text().notNull(),
    credentialID: text().notNull(),
    counter: integer().notNull(),
    deviceType: text().notNull(),
    backedUp: boolean().notNull(),
    transports: text(),
    createdAt: timestamp({ precision: 3 }),
    aaguid: text(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "passkeys_userId_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    index("passkeys_credentialID_idx").using("btree", table.credentialID.asc().nullsLast()),
    index("passkeys_userId_idx").using("btree", table.userId.asc().nullsLast()),
  ],
);

export const Profile = pgTable(
  "Profile",
  {
    userId: text().primaryKey(),
    name: text().default("").notNull(),
    title: text().default("").notNull(),
    location: text().default("").notNull(),
    experience: text().default("").notNull(),
    description: text().default("").notNull(),
    brief: text().default("").notNull(),
    aboutImage: text(),
    aboutImageAlt: text().default("").notNull(),
    aboutText: text().default("").notNull(),
    githubUrl: text(),
    linkedinUrl: text(),
    email: text(),
    active: boolean().default(true).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "Profile_userId_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const rateLimits = pgTable(
  "rateLimits",
  {
    id: text().primaryKey(),
    key: text().notNull(),
    count: integer().notNull(),
    lastRequest: bigint({ mode: "number" }).notNull(),
  },
  (table) => [uniqueIndex("rateLimits_key_key").using("btree", table.key.asc().nullsLast())],
);

export const sessions = pgTable(
  "sessions",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ precision: 3 }).notNull(),
    token: text().notNull(),
    createdAt: timestamp({ precision: 3 })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3 }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    userId: text().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "sessions_userId_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    uniqueIndex("sessions_token_key").using("btree", table.token.asc().nullsLast()),
    index("sessions_userId_idx").using("btree", table.userId.asc().nullsLast()),
  ],
);

export const users = pgTable(
  "users",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean().default(false).notNull(),
    image: text(),
    createdAt: timestamp({ precision: 3 })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3 }).notNull(),
  },
  (table) => [uniqueIndex("users_email_key").using("btree", table.email.asc().nullsLast())],
);

export const verifications = pgTable(
  "verifications",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ precision: 3 }).notNull(),
    createdAt: timestamp({ precision: 3 })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ precision: 3 }).notNull(),
  },
  (table) => [index("verifications_identifier_idx").using("btree", table.identifier.asc().nullsLast())],
);
