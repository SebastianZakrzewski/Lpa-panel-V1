import { describe, expect, it } from "vitest";

import { mapSubmitMonthlyReportRpcError } from "@/features/report/actions/submit-monthly-report-action";
import {
  INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
  NOT_FOUND_MESSAGE,
  STALE_VERSION_MESSAGE,
  SUBMIT_DECLARATION_REQUIRED_MESSAGE,
} from "@/features/report/domain/report-messages";

describe("submit monthly report action / RPC errors", () => {
  it("maps declaration_required to Polish declaration message (PR #51 review)", () => {
    expect(mapSubmitMonthlyReportRpcError("declaration_required")).toBe(
      SUBMIT_DECLARATION_REQUIRED_MESSAGE,
    );
  });

  it("maps incomplete_workshop to dedicated message instead of generic not found", () => {
    expect(mapSubmitMonthlyReportRpcError("incomplete_workshop")).toBe(
      INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
    );
    expect(mapSubmitMonthlyReportRpcError("incomplete_workshop:classes")).not.toBe(
      NOT_FOUND_MESSAGE,
    );
  });

  it("keeps stale_version and default mapping", () => {
    expect(mapSubmitMonthlyReportRpcError("stale_version")).toBe(STALE_VERSION_MESSAGE);
    expect(mapSubmitMonthlyReportRpcError("unknown")).toBe(NOT_FOUND_MESSAGE);
  });
});