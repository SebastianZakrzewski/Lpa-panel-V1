/**
 * Shared completeness and shape case table for unit tests and E03 pgTAP (E02-REQ-75/76, AD-95).
 */
export type FacilityCaseRow = {
  id: string;
  input: {
    name?: string;
    kind?: string;
    city?: string;
    postalCode?: string;
    voivodeshipCode?: string;
    phone?: string;
    email?: string;
  };
  expectAssessOk: boolean;
  expectShapeField?: "postalCode" | "email" | "name";
  expectComplete?: boolean;
  expectStoredPostal?: string | null;
};

const launchKind = "primary_school";
const launchVoivodeship = "mazowieckie";

export const FACILITY_COMPLETENESS_CASE_TABLE: FacilityCaseRow[] = [
  {
    id: "empty-name",
    input: {
      name: "",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: false,
    expectShapeField: "name",
  },
  {
    id: "missing-name",
    input: {
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: false,
    expectShapeField: "name",
  },
  {
    id: "missing-kind",
    input: {
      name: "A",
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "missing-city",
    input: {
      name: "A",
      kind: launchKind,
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "missing-postal",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "missing-voivodeship",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
    },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "five-fields-no-contact",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: true,
  },
  {
    id: "legacy-kind-incomplete",
    input: {
      name: "A",
      kind: "school",
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: false,
  },
  {
    id: "whitespace-name",
    input: {
      name: "   ",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: false,
    expectShapeField: "name",
  },
  {
    id: "invalid-email",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
      email: "bad email",
    },
    expectAssessOk: false,
    expectShapeField: "email",
  },
  {
    id: "postal-canonical",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: true,
    expectStoredPostal: "00-001",
  },
  {
    id: "postal-spaces-invalid",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00 001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: false,
    expectShapeField: "postalCode",
  },
  {
    id: "postal-spaces-around-dash",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00 - 001",
      voivodeshipCode: launchVoivodeship,
    },
    expectAssessOk: true,
    expectComplete: true,
    expectStoredPostal: "00-001",
  },
  {
    id: "email-no-dot",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
      email: "osoba@example",
    },
    expectAssessOk: true,
    expectComplete: true,
  },
  {
    id: "email-two-at",
    input: {
      name: "A",
      kind: launchKind,
      city: "Miasto",
      postalCode: "00-001",
      voivodeshipCode: launchVoivodeship,
      email: "a@@b",
    },
    expectAssessOk: false,
    expectShapeField: "email",
  },
];