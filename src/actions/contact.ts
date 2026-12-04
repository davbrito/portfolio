import { adminMiddleware } from "@/lib/auth/middleware";
import { validateTurnstileToken } from "@/lib/captcha";
import { Messages } from "@/db/schema";
import { createServerFn } from "@tanstack/react-start";
import { desc, eq, isNotNull, isNull } from "drizzle-orm";
import * as z from "zod";

export const contactFormAction = createServerFn({ method: "POST" })
  .validator(
    z.object({
      profileId: z.string(),
      turnstileToken: z.string().nonempty({ error: "Verificación de seguridad requerida" }),
      name: z.string().min(2, { error: "Nombre es requerido" }).max(100).nonempty({ error: "Nombre es requerido" }),
      email: z.email({ error: "Correo inválido" }),
      subject: z
        .string()
        .min(2, { error: "El asunto es requerido" })
        .max(200)
        .nonempty({ error: "El asunto es requerido" }),
      message: z
        .string()
        .nonempty({ error: "El mensaje es requerido" })
        .min(10, { error: "El mensaje es muy corto" })
        .max(5000, { error: "Mensaje muy largo" }),
    }),
  )
  .handler(async ({ data: input, context: { db, ip } }) => {
    const verification = await validateTurnstileToken(input.turnstileToken, ip);
    if (!verification.success) {
      throw new Error("Verificación de seguridad fallida. Intenta nuevamente.");
    }

    await db.insert(Messages).values({
      profileId: input.profileId,
      email: input.email,
      name: input.name,
      subject: input.subject,
      message: input.message,
    });

    return { success: true };
  });

export const listMessagesAction = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .validator(
    z.object({
      filter: z.enum(["all", "read", "unread"]).default("all"),
    }),
  )
  .handler(async ({ data: input, context: { db } }) => {
    const filter =
      input.filter === "read"
        ? isNotNull(Messages.readAt)
        : input.filter === "unread"
          ? isNull(Messages.readAt)
          : undefined;

    const messages = await db
      .select()
      .from(Messages)
      .where(filter)
      .orderBy(desc(Messages.createdAt), desc(Messages.id))
      .limit(500);

    return messages.map((message) => ({
      ...message,
      createdAt: message.createdAt.toISOString(),
      readAt: message.readAt ? message.readAt.toISOString() : null,
    }));
  });

export const markReadMessageAction = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(z.object({ id: z.uuid({ message: "ID inválido" }) }))
  .handler(async ({ data: input, context: { db } }) => {
    await db.update(Messages).set({ readAt: new Date() }).where(eq(Messages.id, input.id));
  });

export const deleteMessageAction = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(z.object({ id: z.uuid({ error: "ID inválido" }) }))
  .handler(async ({ data: input, context: { db } }) => {
    await db.delete(Messages).where(eq(Messages.id, input.id));
  });
