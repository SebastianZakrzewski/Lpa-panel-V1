/**
 * Owner-authored mail markup in COPY blocks. Never interpolate user or trainer data into these strings.
 */
export type TrustedStaticMailHtml = string & { readonly __mailTrustedHtml?: unique symbol };

export function trustedStaticMailHtml(html: string): TrustedStaticMailHtml {
  return html as TrustedStaticMailHtml;
}
