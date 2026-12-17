import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export async function chooseHubDropdown(
  user: UserEvent,
  label: string | RegExp,
  optionName: string | RegExp,
): Promise<void> {
  await user.click(screen.getByRole("button", { name: label }));
  await user.click(screen.getByRole("option", { name: optionName }));
}