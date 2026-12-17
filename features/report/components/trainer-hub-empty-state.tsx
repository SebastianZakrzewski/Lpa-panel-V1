import type { FC, ReactNode } from "react";

import {
  TRAINER_HUB_LIST_FRAME_CLASS,
  TRAINER_HUB_MUTED_TEXT_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

/** Standard list region for trainer hubs: one hairline frame around rows or an empty state. */
export function TrainerHubListFrame({ children }: { children: ReactNode }) {
  return <div className={TRAINER_HUB_LIST_FRAME_CLASS}>{children}</div>;
}

type IconProps = {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
};

type Props = {
  icon: FC<IconProps>;
  title: string;
  description?: string;
  action?: ReactNode;
};

/** Centered empty region inside a Claude-style list frame. */
export function TrainerHubEmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div
      className="flex min-h-[20rem] flex-col items-center justify-center px-6 py-16 text-center"
      role="status"
    >
      <Icon aria-hidden className="size-6 text-primary" />
      <p className="mt-4 text-[15px] font-medium tracking-[-0.01em] text-primary">{title}</p>
      {description ? (
        <p className={cx("mt-1 max-w-sm", TRAINER_HUB_MUTED_TEXT_CLASS)}>{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
