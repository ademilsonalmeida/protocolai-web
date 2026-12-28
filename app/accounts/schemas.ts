import { z } from "zod";

import { missingMessages } from "~/forms/missing-messages";

const email = z
  .string()
  .trim()
  .pipe(z.email({ error: missingMessages.email }).max(254));

const existingPassword = z.string().min(1, missingMessages.password).max(128);

export const loginSchema = z.object({ email, password: existingPassword });

export const registrationSchema = z.object({
  name: z.string().trim().min(1, missingMessages.name).max(120, "Use até 120 caracteres."),
  email,
  password: z.string().min(10, "Use pelo menos 10 caracteres.").max(128, "Use até 128 caracteres."),
});

export const deletionSchema = z.object({ password: existingPassword });

export const profileSchema = z.object({
  name: z.string(),
  email: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});
