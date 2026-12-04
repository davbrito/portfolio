# Base de datos

La aplicación usa **Drizzle ORM** (`drizzle-orm@1.0.0-rc.6`) sobre PostgreSQL (Neon).

## Archivos

| Archivo                     | Propósito                                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/db/schema.ts`          | Definición de tablas, índices y foreign keys. Es la fuente de verdad del esquema.                                                                 |
| `src/db/relations.ts`       | Relaciones de Drizzle (`defineRelations`).                                                                                                        |
| `src/db/index.ts`           | Cliente `db` (pool de `pg` + `attachDatabasePool` de Vercel).                                                                                     |
| `drizzle.config.ts`         | Configuración de Drizzle Kit.                                                                                                                     |
| `drizzle/`                  | Migraciones generadas. No editar `snapshot.json` a mano.                                                                                          |
| `scripts/mark-baseline.mjs` | Marca la migración baseline como aplicada sin ejecutar DDL. Solo para databases que ya tenían el esquema (por ejemplo, la que gestionaba Prisma). |

`src/lib/auth.ts` usa `drizzleAdapter` con `provider: "pg"`, `usePlural: true` y el objeto `schema`. Las claves de las tablas de auth deben seguir siendo `users`, `sessions`, `accounts`, `verifications`, `passkeys` y `rateLimits`.

## Comandos

```bash
pnpm db:generate <nombre>  # p. ej. pnpm db:generate add_projects_table
pnpm db:migrate      # aplica las migraciones pendientes
pnpm db:pull         # introspecciona la DB (solo si hace falta)
pnpm db:studio       # Drizzle Studio
pnpm db:mark-baseline # una sola vez en databases que ya tenían el esquema
```

Usar siempre nombres descriptivos para las migraciones: `add_projects_table`, `drop_legacy_account_issuer`, etc. El nombre forma parte del historial y es lo que se lee en el ledger.

Para cambios de esquema:

1. Editar `src/db/schema.ts`.
2. `pnpm db:generate <nombre>` y revisar el `migration.sql` generado.
3. Commitear `drizzle/`.
4. Aplicar con el workflow `migrate` (o `pnpm db:migrate`).

## Baseline en databases existentes

El baseline se generó con `drizzle-kit pull --init` contra la database de desarrollo, que ya tenía las 8 tablas. Ese comando crea la migración, escribe la tabla `drizzle.__drizzle_migrations` y la marca como aplicada **sin ejecutar el DDL**.

La database de producción necesita el mismo paso una sola vez. Antes del primer deploy con Drizzle, ejecutar en orden:

```bash
DATABASE_URL_UNPOOLED="postgresql://..." pnpm db:mark-baseline
DATABASE_URL_UNPOOLED="postgresql://..." pnpm db:migrate
```

El primer comando marca el baseline sin ejecutar DDL; el segundo aplica las migraciones posteriores (por ejemplo, la limpieza de `accounts.issuer`). El script de baseline es idempotente: si ya está marcado, no hace nada. Si la database está vacía, no marca nada y deja que `db:migrate` cree el esquema desde cero.

No usar `drizzle-kit push` contra producción.

## Objetos legacy de Prisma

En la database siguen existiendo `_prisma_migrations` y el schema `prisma_contract` (marker/ledger de Prisma 8). Drizzle los ignora: `drizzle.config.ts` filtra `_prisma_migrations` y limita el schema a `public`.

Se pueden eliminar después de validar la migración:

```sql
DROP TABLE IF EXISTS _prisma_migrations;
DROP SCHEMA IF EXISTS prisma_contract CASCADE;
```

## Ventana de transición en producción

El baseline y la migración `drop_legacy_account_issuer` ya se aplicaron en producción. Como el deploy anterior todavía usa Prisma, que selecciona `accounts.issuer` en sus consultas, la columna se volvió a crear temporalmente con un default:

```sql
ALTER TABLE "accounts" ADD COLUMN IF NOT EXISTS "issuer" text NOT NULL DEFAULT '';
```

Después de desplegar la versión con Drizzle, eliminarla:

```sql
ALTER TABLE "accounts" DROP COLUMN IF EXISTS "issuer";
```
