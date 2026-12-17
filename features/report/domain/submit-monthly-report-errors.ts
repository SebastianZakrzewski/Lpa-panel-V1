import {
  INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE,
  NOT_FOUND_MESSAGE,
  STALE_VERSION_MESSAGE,
  SUBMIT_DECLARATION_REQUIRED_MESSAGE,
} from "./report-messages";

export function mapSubmitMonthlyReportRpcError(message: string): string {
  if (message.includes("stale_version")) {
    return STALE_VERSION_MESSAGE;
  }
  if (message.includes("declaration_required")) {
    return SUBMIT_DECLARATION_REQUIRED_MESSAGE;
  }
  if (message.includes("incomplete_workshop")) {
    return INCOMPLETE_WORKSHOP_SUBMIT_MESSAGE;
  }
  return NOT_FOUND_MESSAGE;
}