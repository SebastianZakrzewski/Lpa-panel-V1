/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { WorkshopV2Form, emptyWorkshopDraft } from "@/features/report/components/workshop-v2-form";

afterEach(() => {
  cleanup();
});

describe("WorkshopV2Form file upload labels", () => {
  it('shows "Wgraj plik" upload button without a duplicate "Wybierz plik" button', async () => {
    const setDraft = vi.fn();
    render(
      <WorkshopV2Form
        draft={{ ...emptyWorkshopDraft("fac-1", "2026-08-01"), file: null }}
        setDraft={setDraft}
        facilities={[{ id: "fac-1", name: "Szkoła" }]}
        fundingSources={[{ code: "school", label: "Szkoła", requiresDescription: false }]}
        showFile
        uploading={false}
        pending={false}
        onUpload={vi.fn()}
        onSave={vi.fn()}
        onCancel={vi.fn()}
        attachedConfirmationName="minimal.pdf"
      />,
    );

    expect(screen.getByRole("button", { name: "Wgraj plik" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Wybierz plik" })).toBeNull();
    expect(screen.getByText(/Plik załączony/)).toBeTruthy();
    expect(screen.getByLabelText("Plik potwierdzenia")).toBeTruthy();
  });

  it('shows "Wgrywanie…" on the upload button while uploading', async () => {
    render(
      <WorkshopV2Form
        draft={{
          ...emptyWorkshopDraft("fac-1", "2026-08-01"),
          file: new File(["x"], "minimal.pdf", { type: "application/pdf" }),
        }}
        setDraft={vi.fn()}
        facilities={[{ id: "fac-1", name: "Szkoła" }]}
        fundingSources={[{ code: "school", label: "Szkoła", requiresDescription: false }]}
        showFile
        uploading
        pending={false}
        onUpload={vi.fn()}
        onSave={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    const uploadButton = screen.getByRole("button", { name: "Wgrywanie…" });
    expect(uploadButton).toHaveProperty("disabled", true);
    expect(screen.getByText("Wgrywanie pliku…")).toBeTruthy();
  });

  it("calls onSave when Zapisz is clicked (file selected separately)", async () => {
    const onSave = vi.fn();
    const user = userEvent.setup();
    render(
      <WorkshopV2Form
        draft={{
          ...emptyWorkshopDraft("fac-1", "2026-08-01"),
          file: new File(["x"], "minimal.pdf", { type: "application/pdf" }),
        }}
        setDraft={vi.fn()}
        facilities={[{ id: "fac-1", name: "Szkoła" }]}
        fundingSources={[{ code: "school", label: "Szkoła", requiresDescription: false }]}
        showFile
        uploading={false}
        pending={false}
        onUpload={vi.fn()}
        onSave={onSave}
        onCancel={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Zapisz" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});