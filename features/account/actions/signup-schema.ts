import { z } from "zod";

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Uzupełnij e-mail.")
    .email("Uzupełnij e-mail."),
  password: z.string().min(1, "Uzupełnij hasło.").min(8, "Hasło ma mniej niż 8 znaków."),
  captchaToken: z.string().min(1, "Potwierdź, że nie jesteś automatem."),
});

export type SignupInput = z.infer<typeof signupSchema>;