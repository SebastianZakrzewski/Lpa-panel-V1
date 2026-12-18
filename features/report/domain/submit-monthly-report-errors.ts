import {
  GAP_FILE_MESSAGE,
  INCOMPLETE_FACILITY_SUBMIT_MESSAGE,
  INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
  NOT_FOUND_MESSAGE,
  STALE_VERSION_MESSAGE,
  SUBMIT_DECLARATION_REQUIRED_MESSAGE,
  SUBMIT_INVALID_KIND_MESSAGE,
  SUBMIT_UNEXPECTED_ERROR_MESSAGE,
  WORKSHOPS_REQUIRED_MESSAGE,
  ZERO_REPORT_HAS_WORKSHOPS_MESSAGE,
} from "./report-messages";

export type SubmitMonthlyReportRpcErrorInput = {
  message: string;
  code?: string | null;
};

export type MappedSubmitMonthlyReportRpcError = {
  formError: string;
  isUnexpected: boolean;
};

function mapKnownSubmitMonthlyReportDomainMessage(message: string): string | null {
  if (message.includes("stale_version")) {
    return STALE_VERSION_MESSAGE;
  }
  if (message.includes("declaration_required")) {
    return SUBMIT_DECLARATION_REQUIRED_MESSAGE;
  }
  if (message.includes("incomplete_workshop")) {
    return INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE;
  }
  if (message.includes("incomplete_facility")) {
    return INCOMPLETE_FACILITY_SUBMIT_MESSAGE;
  }
  if (message.includes("missing_document")) {
    return GAP_FILE_MESSAGE;
  }
  if (message.includes("zero_report_has_workshops")) {
    return ZERO_REPORT_HAS_WORKSHOPS_MESSAGE;
  }
  if (message.includes("workshops_required")) {
    return WORKSHOPS_REQUIRED_MESSAGE;
  }
  if (message.includes("invalid_kind")) {
    return SUBMIT_INVALID_KIND_MESSAGE;
  }
  if (message.includes("not_found")) {
    return NOT_FOUND_MESSAGE;
  }
  return null;
}

export function mapSubmitMonthlyReportRpcError(
  error: SubmitMonthlyReportRpcErrorInput | string,
): MappedSubmitMonthlyReportRpcError {
  const message = typeof error === "string" ? error : error.message;
  const known = mapKnownSubmitMonthlyReportDomainMessage(message);
  if (known) {
    return { formError: known, isUnexpected: false };
  }
  return { formError: SUBMIT_UNEXPECTED_ERROR_MESSAGE, isUnexpected: true };
}