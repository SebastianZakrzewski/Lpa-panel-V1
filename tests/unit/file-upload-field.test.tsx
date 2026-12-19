/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { FileUploadField } from "@/lib/ui/components/file-upload-field";

afterEach(() => {
  cleanup();
});

describe("FileUploadField (BUG-020)", () => {
  it("renders Polish dropzone hint and triggers onFileSelect", async () => {
    const onFileSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <FileUploadField
        variant="dropzone"
        accept="application/pdf"
        ariaLabel="Plik potwierdzenia"
        chooseLabel="Załącz plik"
        dropzoneHint="Przeciągnij plik tutaj lub kliknij, aby wybrać — PDF, JPG, PNG"
        onFileSelect={onFileSelect}
      />,
    );

    expect(screen.getByText("Załącz plik")).toBeTruthy();
    expect(
      screen.getByText("Przeciągnij plik tutaj lub kliknij, aby wybrać — PDF, JPG, PNG"),
    ).toBeTruthy();

    const file = new File(["x"], "minimal.pdf", { type: "application/pdf" });
    const input = screen.getByLabelText("Plik potwierdzenia");
    await user.upload(input, file);
    expect(onFileSelect).toHaveBeenCalledWith(file);
  });

  it("renders Polish avatar CTA labels", () => {
    const { rerender } = render(
      <FileUploadField
        variant="button"
        accept="image/png"
        ariaLabel="Zdjęcie profilowe"
        chooseLabel="Wybierz zdjęcie"
        changeLabel="Zmień zdjęcie"
        onFileSelect={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Wybierz zdjęcie" })).toBeTruthy();

    rerender(
      <FileUploadField
        variant="button"
        accept="image/png"
        ariaLabel="Zdjęcie profilowe"
        chooseLabel="Wybierz zdjęcie"
        changeLabel="Zmień zdjęcie"
        preferChangeLabel
        selectedFileName="avatar.png"
        onFileSelect={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Zmień zdjęcie" })).toBeTruthy();
    expect(screen.getByText("avatar.png")).toBeTruthy();
  });
});