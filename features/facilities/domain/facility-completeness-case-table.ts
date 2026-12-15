/**
 * Shared completeness and shape case table for unit tests and E03 pgTAP (E02-REQ-75/76).
 */
export type FacilityCaseRow = {
  id: string;
  input: {
    name?: string;
    kind?: string;
    city?: string;
    postalCode?: string;
    phone?: string;
    email?: string;
  };
  expectAssessOk: boolean;
  expectShapeField?: "postalCode" | "email" | "name";
  expectComplete?: boolean;
  expectStoredPostal?: string | null;
};

export const FACILITY_COMPLETENESS_CASE_TABLE: FacilityCaseRow[] = [
  {
    id: "empty-name",
    input: {
      name: "",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "123",
    },
    expectAssessOk: false,
    expectShapeField: "name",
  },
  {
    id: "missing-name",
    input: { kind: "school", city: "Miasto", postalCode: "00-000", phone: "123" },
    expectAssessOk: false,
    expectShapeField: "name",
  },
  {
    id: "missing-kind",
    input: { name: "A", city: "Miasto", postalCode: "00-000", phone: "123" },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "missing-city",
    input: { name: "A", kind: "school", postalCode: "00-000", phone: "123" },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "missing-postal",
    input: { name: "A", kind: "school", city: "Miasto", phone: "123" },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "missing-contact",
    input: { name: "A", kind: "school", city: "Miasto", postalCode: "00-000" },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "phone-only",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "123456789",
    },
    expectAssessOk: true,
    expectComplete: true,
  },
  {
    id: "email-only",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      email: "osoba@example.com",
    },
    expectAssessOk: true,
    expectComplete: true,
  },
  {
    id: "phone-and-email",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "1",
      email: "osoba@example.com",
    },
    expectAssessOk: true,
    expectComplete: true,
  },
  {
    id: "whitespace-name",
    input: {
      name: "   ",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "1",
    },
    expectAssessOk: false,
    expectShapeField: "name",
  },
  {
    id: "invalid-email-with-phone",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "1",
      email: "bad email",
    },
    expectAssessOk: false,
    expectShapeField: "email",
  },
  {
    id: "invalid-email-no-phone",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      email: "bad@",
    },
    expectAssessOk: false,
    expectShapeField: "email",
  },
  {
    id: "postal-canonical",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      phone: "1",
    },
    expectAssessOk: true,
    expectComplete: true,
    expectStoredPostal: "00-000",
  },
  {
    id: "postal-spaces-invalid",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00 000",
      phone: "1",
    },
    expectAssessOk: false,
    expectShapeField: "postalCode",
  },
  {
    id: "postal-spaces-around-dash",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00 - 000",
      phone: "1",
    },
    expectAssessOk: true,
    expectComplete: true,
    expectStoredPostal: "00-000",
  },
  {
    id: "email-no-dot",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      email: "osoba@example",
    },
    expectAssessOk: true,
    expectComplete: true,
  },
  {
    id: "email-two-at",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-000",
      email: "a@@b",
    },
    expectAssessOk: false,
    expectShapeField: "email",
  },
];