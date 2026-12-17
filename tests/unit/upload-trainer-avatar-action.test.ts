import { beforeEach, describe, expect, it, vi } from "vitest";

import { PROFILE_PHOTO_TYPE_MESSAGE } from "@/features/account/domain/profile-photo";

const getUser = vi.fn();
const writeOwnTrainerAvatar = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { getUser },
  })),
}));

vi.mock("@/features/account/repositories/trainer-profile-repository", () => ({
  writeOwnTrainerAvatar: (...args: unknown[]) => writeOwnTrainerAvatar(...args),
}));

describe("uploadTrainerAvatarAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getUser.mockResolvedValue({ data: { user: { id: "trainer-1" } } });
    writeOwnTrainerAvatar.mockResolvedValue("https://signed.example/avatar");
  });

  it("rejects a non-image body labelled image/jpeg", async () => {
    const { uploadTrainerAvatarAction } = await import(
      "@/features/account/actions/upload-trainer-avatar-action"
    );
    const formData = new FormData();
    const file = new File(["not-an-image"], "fake.jpg", { type: "image/jpeg" });
    formData.set("avatar", file);

    const result = await uploadTrainerAvatarAction(formData);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.formError).toBe(PROFILE_PHOTO_TYPE_MESSAGE);
    }
    expect(writeOwnTrainerAvatar).not.toHaveBeenCalled();
  });
});