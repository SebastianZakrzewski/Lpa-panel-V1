"use client";

import Link from "next/link";

import { KindChip, StageChip, TimingChip } from "@/features/report/components/report-chips";
import type { ClassifiedMonth } from "@/features/report/domain/classify-months";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { Button } from "@/components/base/buttons/button";
import { TRAINER_HUB_BUTTON_SECONDARY_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";
import { Table, TableCard } from "@/components/application/table/table";

type ReportRow = {
  month: string;
  status?: string;
  kind?: string | null;
};

type Props = {
  classified: ClassifiedMonth[];
  reportByMonth: Map<string, ReportRow>;
};

function reportStage(status: string | undefined): "missing" | "open" | "submitted" {
  if (status === "submitted") {
    return "submitted";
  }
  if (status === "open") {
    return "open";
  }
  return "missing";
}

export function TrainerMonthsObligations({ classified, reportByMonth }: Props) {
  return (
    <>
      <div className="hidden sm:block">
        <TableCard.Root className="ring-1 ring-secondary">
          <Table aria-label="Obowiązki raportowe">
            <Table.Header>
              <Table.Head id="month" label="Miesiąc" isRowHeader />
              <Table.Head id="stage" label="Etap" />
              <Table.Head id="kind" label="Rodzaj" />
              <Table.Head id="timing" label="Termin" />
              <Table.Head id="action" label="Akcja" />
            </Table.Header>
            <Table.Body>
              {classified.map(({ month: m, timing }) => {
                const report = reportByMonth.get(m);
                const stage = reportStage(report?.status);
                const monthHref = `/reports?month=${m.slice(0, 7)}`;
                return (
                  <Table.Row key={m}>
                    <Table.Cell>{formatPolishMonthTitle(m)}</Table.Cell>
                    <Table.Cell>
                      <StageChip status={stage} />
                    </Table.Cell>
                    <Table.Cell>
                      {stage !== "missing" && report?.kind === "zero" && <KindChip kind="zero" />}
                      {stage !== "missing" && report?.kind === "workshops" && (
                        <KindChip kind="workshops" />
                      )}
                      {stage === "missing" && "—"}
                    </Table.Cell>
                    <Table.Cell>
                      <TimingChip timing={timing} />
                    </Table.Cell>
                    <Table.Cell>
                      {stage === "open" && (
                        <Button
                          href={monthHref}
                          color="secondary"
                          className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                        >
                          Otwórz szkic
                        </Button>
                      )}
                      {stage === "submitted" && (
                        <Link href={monthHref} className="text-sm underline">
                          Tylko odczyt
                        </Link>
                      )}
                      {stage === "missing" && (
                        <span className="text-sm text-secondary">Osobny szkic tego miesiąca</span>
                      )}
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </TableCard.Root>
      </div>
      <ul aria-label="Obowiązki raportowe" className="flex flex-col gap-3 sm:hidden">
        {classified.map(({ month: m, timing }) => {
          const report = reportByMonth.get(m);
          const stage = reportStage(report?.status);
          const monthHref = `/reports?month=${m.slice(0, 7)}`;
          return (
            <li key={m} className="rounded-xl border border-secondary bg-primary p-4">
              <Link href={monthHref} className="font-semibold text-primary underline">
                {formatPolishMonthTitle(m)}
              </Link>
              <div className="mt-2 flex flex-wrap gap-2">
                <StageChip status={stage} />
                {stage !== "missing" && report?.kind === "zero" && <KindChip kind="zero" />}
                {stage !== "missing" && report?.kind === "workshops" && (
                  <KindChip kind="workshops" />
                )}
                <TimingChip timing={timing} />
              </div>
              <div className="mt-3 text-sm">
                {stage === "open" && (
                  <Button
                    href={monthHref}
                    color="secondary"
                    className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
                  >
                    Otwórz szkic
                  </Button>
                )}
                {stage === "submitted" && (
                  <Link href={monthHref} className="underline">
                    Tylko odczyt
                  </Link>
                )}
                {stage === "missing" && (
                  <span className="text-secondary">Osobny szkic tego miesiąca</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}