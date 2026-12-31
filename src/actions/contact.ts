import { adminMiddleware } from "@/lib/auth/middleware";
import { validateTurnstileToken } from "@/lib/captcha";
import { Messages } from "@/db/schema";
import { createServerFn } from "@tanstack/react-start";
import { desc, eq, isNotNull, isNull } from "drizzle-orm";
import * as z from "zod";

const contactSchema = z.object({
  profileId: z.string().min(1, { error: "Perfil inválido" }),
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
});

export type ContactFormResult =
  | { success: true }
  | {
      success: false;
      fieldErrors?: Partial<Record<"name" | "email" | "subject" | "message", string>>;
      formError?: string;
    };

export const contactFormAction = createServerFn({ method: "POST" })
  .validator(z.unknown())
  .handler(async ({ data: rawInput, context: { db, ip } }): Promise<ContactFormResult> => {
    const parsed = contactSchema.safeParse(rawInput);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<"name" | "email" | "subject" | "message", string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "email" || field === "subject" || field === "message") {
          fieldErrors[field] ??= issue.message;
        }
      }
      const hasFieldErrors = Object.values(fieldErrors).some(Boolean);
      return {
        success: false,
        fieldErrors,
        formError: hasFieldErrors
          ? "Revisa los campos marcados."
          : (parsed.error.issues[0]?.message ?? "No se pudo validar el formulario."),
      };
    }

    const input = parsed.data;
    try {
      const verification = await validateTurnstileToken(input.turnstileToken, ip);
      if (!verification.success) {
        return { success: false, formError: "Verificación de seguridad fallida. Intenta nuevamente." };
      }
    } catch (error) {
      console.error("Turnstile verification error:", error);
      return { success: false, formError: "No se pudo verificar la solicitud. Intenta nuevamente." };
    }

    try {
      await db.insert(Messages).values({
        profileId: input.profileId,
        email: input.email,
        name: input.name,
        subject: input.subject,
        message: input.message,
      });
    } catch (error) {
      console.error("Failed to store contact message:", error);
      return { success: false, formError: "No se pudo enviar el mensaje. Intenta nuevamente." };
    }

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
