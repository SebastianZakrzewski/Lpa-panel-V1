export type FieldErrors = Record<string, string>;

export type ActionResult<T extends Record<string, unknown> = Record<string, never>> =
  | ({ ok: true } & T)
  | {
      ok: false;
      fieldErrors?: FieldErrors;
      formError?: string;
    };