import "temporal-polyfill/full/global";

import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "../../prisma8/generated/contract.js";
import contractJson from "../../prisma8/generated/contract.json" with { type: "json" };
import { DATABASE_URL } from "./server-env";

export const contract = contractFromJson<Contract>(contractJson);

export const db8 = postgres({
  contract,
  url: DATABASE_URL,
});
