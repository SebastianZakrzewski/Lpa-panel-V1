"use client";

import { TrainerHubPromoBanner } from "@/features/report/components/trainer-hub-promo-banner";
import {
  MOJE_WARSZTATY_PAGE_SUBTITLE,
  MOJE_WARSZTATY_PAGE_TITLE,
} from "@/features/report/domain/report-messages";

export function MojeWarsztatyPromoBanner() {
  return (
    <TrainerHubPromoBanner
      headingId="moje-warsztaty-promo-heading"
      title={MOJE_WARSZTATY_PAGE_TITLE}
      tagline={MOJE_WARSZTATY_PAGE_SUBTITLE}
      size="compact"
    />
  );
}