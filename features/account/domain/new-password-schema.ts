import { z } from "zod";

const MIN_LENGTH = 8;

export const newPasswordSchema = z
  .object({
    password: z.string().min(MIN_LENGTH, "Hasło musi mieć co najmniej 8 znaków."),
    passwordConfirm: z.string().min(1, "Uzupełnij powtórzenie hasła."),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.passwordConfirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Hasła są różne.",
        path: ["passwordConfirm"],
      });
    }
  });

export { MIN_LENGTH as NEW_PASSWORD_MIN_LENGTH };