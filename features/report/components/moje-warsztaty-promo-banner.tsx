"use client";

import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  MOJE_WARSZTATY_PAGE_TITLE,
  TRAINER_HUB_PROMO_TAGLINE,
} from "@/features/report/domain/report-messages";

export function MojeWarsztatyPromoBanner() {
  return (
    <TrainerHubPromoBanner
      headingId="moje-warsztaty-promo-heading"
      title={MOJE_WARSZTATY_PAGE_TITLE}
      tagline={TRAINER_HUB_PROMO_TAGLINE}
      size="compact"
    />
  );
}