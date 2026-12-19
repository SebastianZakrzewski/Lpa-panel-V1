/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  GAP_FILE_MESSAGE,
  GAP_TRUTH_DECLARATION,
} from "@/features/report/domain/report-messages";
import type { MonthReportPageData } from "@/features/report/server/load-month-report-page";
import { MonthReportEditor } from "@/features/report/components/month-report-editor";

const refresh = vi.fn();
const saveWorkshopDraftAction = vi.fn();
const attachWorkshopDocumentAction = vi.fn();
const signedUploadUrlAction = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh,
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

vi.mock("@/features/report/actions/save-workshop-draft-action", () => ({
  saveWorkshopDraftAction: (...args: unknown[]) => saveWorkshopDraftAction(...args),
}));

vi.mock("@/features/report/actions/attach-workshop-document-action", () => ({
  attachWorkshopDocumentAction: (...args: unknown[]) => attachWorkshopDocumentAction(...args),
}));

vi.mock("@/features/report/actions/signed-upload-url-action", () => ({
  signedUploadUrlAction: (...args: unknown[]) => signedUploadUrlAction(...args),
}));

const workshopId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const facilityId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function minimalPageData(): MonthReportPageData {
  return {
    month: "2026-08-01",
    reportId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    reportVersion: 1,
    reportKind: "workshops",
    status: "open",
    companyReminder: false,
    workshops: [
      {
        id: workshopId,
        version: 1,
        stackLabel: "Warsztat 1",
        facilityId,
        facilityName: "Szkoła",
        facilityComplete: true,
        model: "own_unpaid",
        children: 12,
        teachingPeriods: 2,
        deliveryDate: "2026-08-10",
        deliveryEndDate: "2026-08-10",
        fundingSourceCode: "school",
        fundingDescription: null,
        foundationOrderNumber: null,
        groupCount: 1,
        classes: "3a",
        ageFrom: 8,
        ageTo: 10,
        coTrainerText: null,
        courseText: "Opis",
        licenceLine: null,
        documentName: null,
      },
    ],
    gaps: [
      {
        workshopLabel: "Warsztat 1",
        missing: GAP_FILE_MESSAGE,
        kind: "file",
      },
      {
        workshopLabel: "Raport",
        missing: GAP_TRUTH_DECLARATION,
        kind: "declaration",
      },
    ],
    submitEnabled: false,
    submittedMessage: false,
    submittedIsZero: false,
    monthTiming: "on_time",
  };
}

afterEach(() => {
  cleanup();
});

describe("MonthReportEditor upload sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window.navigator, "onLine", {
      value: true,
      configurable: true,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true })),
    );
    saveWorkshopDraftAction.mockResolvedValue({
      ok: true,
      reportId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      reportVersion: 1,
      reportMonth: "2026-08-01",
      workshopId,
      workshopVersion: 2,
    });
    signedUploadUrlAction.mockResolvedValue({
      ok: true,
      signedUrl: "https://example.com/upload",
      path: "trainer/ws/key",
    });
    attachWorkshopDocumentAction.mockResolvedValue({ ok: true, documentId: "doc-1" });
  });

  it("save with selected file uploads, attaches, and clears file gap in client state", async () => {
    const user = userEvent.setup();
    render(
      <MonthReportEditor
        data={minimalPageData()}
        facilities={[{ id: facilityId, name: "Szkoła" }]}
        fundingSources={[{ code: "school", label: "Szkoła", requiresDescription: false }]}
        editWorkshopId={workshopId}
        pageTitle="Sierpień 2026"
      />,
    );

    const fileInput = screen.getByLabelText("Plik potwierdzenia");
    await user.upload(
      fileInput,
      new File(["%PDF"], "minimal.pdf", { type: "application/pdf" }),
    );

    await waitFor(() => {
      expect(saveWorkshopDraftAction).toHaveBeenCalled();
      expect(attachWorkshopDocumentAction).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(screen.getByText(/Plik załączony/)).toBeTruthy();
    });
    await user.click(screen.getByRole("button", { name: "Anuluj" }));
    await waitFor(() => {
      expect(screen.queryByText(GAP_FILE_MESSAGE)).toBeNull();
    });
    const submitButton = screen.getByRole("button", { name: "Złóż raport" });
    expect(submitButton).toHaveProperty("disabled", false);
    expect(refresh).not.toHaveBeenCalled();
  });

  it("keeps the open composer and Plik załączony when props.data updates after revalidate", async () => {
    const user = userEvent.setup();
    const initial = minimalPageData();
    const facilityProps = {
      facilities: [{ id: facilityId, name: "Szkoła" }],
      fundingSources: [{ code: "school", label: "Szkoła", requiresDescription: false }],
      editWorkshopId: workshopId,
      pageTitle: "Sierpień 2026",
    };

    const { rerender } = render(<MonthReportEditor data={initial} {...facilityProps} />);

    const fileInput = screen.getByLabelText("Plik potwierdzenia");
    await user.upload(
      fileInput,
      new File(["%PDF"], "minimal.pdf", { type: "application/pdf" }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Plik załączony/)).toBeTruthy();
    });

    const refreshed: MonthReportPageData = {
      ...initial,
      reportVersion: 2,
      workshops: [
        {
          ...initial.workshops[0]!,
          version: 3,
          documentName: "minimal.pdf",
        },
      ],
      gaps: initial.gaps.filter((gap) => gap.kind !== "file"),
      submitEnabled: false,
    };

    rerender(<MonthReportEditor data={refreshed} {...facilityProps} />);

    expect(screen.getByTestId("workshop-v2-form")).toBeTruthy();
    expect(screen.getByText(/Plik załączony/)).toBeTruthy();
  });
});