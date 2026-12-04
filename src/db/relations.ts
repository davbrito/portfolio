import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  accounts: {
    user: r.one.users({
      from: r.accounts.userId,
      to: r.users.id,
    }),
  },
  users: {
    accounts: r.many.accounts(),
    passkeys: r.many.passkeys(),
    Profiles: r.many.Profile(),
    sessions: r.many.sessions(),
  },
  Messages: {
    Profile: r.one.Profile({
      from: r.Messages.profileId,
      to: r.Profile.userId,
    }),
  },
  Profile: {
    Messages: r.many.Messages(),
    user: r.one.users({
      from: r.Profile.userId,
      to: r.users.id,
    }),
  },
  passkeys: {
    user: r.one.users({
      from: r.passkeys.userId,
      to: r.users.id,
    }),
  },
  sessions: {
    user: r.one.users({
      from: r.sessions.userId,
      to: r.users.id,
    }),
  },
}));
