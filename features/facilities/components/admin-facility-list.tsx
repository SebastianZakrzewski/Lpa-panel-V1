"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { loadAdminFacilityPreviewAction } from "@/features/facilities/actions/load-admin-facility-preview-action";
import { FacilityReadOnlyPreview } from "@/features/facilities/components/facility-read-only-preview";
import {
  ADMIN_FACILITY_PAGE_SIZE,
  formatAdminPagerLabel,
} from "@/features/facilities/domain/admin-facilities-paging";
import { formatOwnerCompanyName } from "@/features/facilities/domain/format-company-name";
import {
  EMPTY_ADMIN_FACILITY_LIST_MESSAGE,
  FACILITY_READ_FAILED,
  INCOMPLETE_CHIP_LABEL,
  NOT_FOUND_MESSAGE,
  STREET_FALLBACK,
} from "@/features/facilities/domain/facility-messages";
import type { AdminFacilityRow } from "@/features/facilities/repositories/facilities-repository";
import type { FacilityFormState } from "@/features/facilities/domain/facility-form-state";
import { Button } from "@/components/base/buttons/button";
import { Table, TableCard } from "@/components/application/table/table";

type AdminFacilityListProps = {
  rows: AdminFacilityRow[];
  page: number;
  totalCount: number;
};

type PreviewState =
  | { status: "idle" }
  | { status: "loading"; facilityId: string }
  | {
      status: "ready";
      facilityId: string;
      form: FacilityFormState;
      companyName: string | null;
    }
  | { status: "not-found"; facilityId: string }
  | { status: "error"; facilityId: string };

const DESKTOP_PREVIEW_MIN = 1024;

export function AdminFacilityList({ rows, page, totalCount }: AdminFacilityListProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_FACILITY_PAGE_SIZE));
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" });
  const [isDesktop, setIsDesktop] = useState(true);
  const tableRowFocusRefs = useRef(new Map<string, HTMLButtonElement>());
  const cardRowFocusRefs = useRef(new Map<string, HTMLButtonElement>());
  const lastOpenedFacilityId = useRef<string | null>(null);
  const scrollPositionRef = useRef(0);
  const pendingPreviewId = useRef<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_PREVIEW_MIN}px)`);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const closePreview = useCallback(() => {
    const facilityId = lastOpenedFacilityId.current;
    pendingPreviewId.current = null;
    setPreview({ status: "idle" });
    window.scrollTo({ top: scrollPositionRef.current });
    if (facilityId) {
      const desktop = window.matchMedia(`(min-width: ${DESKTOP_PREVIEW_MIN}px)`).matches;
      const focusMap = desktop ? tableRowFocusRefs : cardRowFocusRefs;
      const trigger = focusMap.current.get(facilityId);
      trigger?.focus();
    }
  }, []);

  const openPreview = useCallback(async (facilityId: string) => {
    scrollPositionRef.current = window.scrollY;
    lastOpenedFacilityId.current = facilityId;
    pendingPreviewId.current = facilityId;
    setPreview({ status: "loading", facilityId });
    try {
      const result = await loadAdminFacilityPreviewAction(facilityId);
      if (pendingPreviewId.current !== facilityId) {
        return;
      }
      if (result.ok) {
        setPreview({
          status: "ready",
          facilityId,
          form: result.form,
          companyName: result.companyName,
        });
        return;
      }
      if (result.reason === "not-found") {
        setPreview({ status: "not-found", facilityId });
        return;
      }
      setPreview({ status: "error", facilityId });
    } catch {
      if (pendingPreviewId.current !== facilityId) {
        return;
      }
      setPreview({ status: "error", facilityId });
    }
  }, []);

  useEffect(() => {
    if (preview.status === "idle") {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreview();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preview.status, closePreview]);

  if (rows.length === 0 && totalCount === 0) {
    return (
      <div>
        <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
        <p role="status">{EMPTY_ADMIN_FACILITY_LIST_MESSAGE}</p>
      </div>
    );
  }

  const pager =
    totalPages > 1 ? (
      <nav className="mt-4 flex flex-wrap items-center gap-3" aria-label="Paginacja">
        {page > 1 ? (
          <Link
            href={`/admin/facilities?page=${page - 1}`}
            className="inline-flex min-h-10 items-center rounded-full border border-secondary px-3 text-sm font-semibold text-primary no-underline"
          >
            Poprzednia
          </Link>
        ) : (
          <Button type="button" isDisabled>
            Poprzednia
          </Button>
        )}
        <span>{formatAdminPagerLabel(page, totalPages)}</span>
        {page < totalPages ? (
          <Link
            href={`/admin/facilities?page=${page + 1}`}
            className="inline-flex min-h-10 items-center rounded-full border border-secondary px-3 text-sm font-semibold text-primary no-underline"
          >
            Następna
          </Link>
        ) : (
          <Button type="button" isDisabled>
            Następna
          </Button>
        )}
      </nav>
    ) : null;

  const previewPanel =
    preview.status === "ready" ? (
      <FacilityReadOnlyPreview form={preview.form} companyName={preview.companyName} />
    ) : preview.status === "loading" ? (
      <p className="text-sm text-tertiary">Ładowanie podglądu…</p>
    ) : preview.status === "not-found" ? (
      <p role="status" className="text-sm text-tertiary">
        {NOT_FOUND_MESSAGE}
      </p>
    ) : preview.status === "error" ? (
      <p role="alert" className="text-sm text-error-primary">
        {FACILITY_READ_FAILED}
      </p>
    ) : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-0">
        <div className="min-w-0 px-4 py-8 lg:px-6">
          <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>

          <TableCard.Root className="mt-4 hidden ring-1 ring-secondary lg:block">
            <Table aria-label="Lista placówek" size="sm" className="text-left text-sm">
              <Table.Header>
                <Table.Head id="name" label="Nazwa" isRowHeader />
                <Table.Head id="city" label="Miejscowość" />
                <Table.Head id="company" label="Firma" />
                <Table.Head id="complete" label="Komplet" />
              </Table.Header>
              <Table.Body>
                {rows.map((row) => (
                  <AdminTableRow
                    key={row.facility.id}
                    row={row}
                    isSelected={
                      preview.status !== "idle" && preview.facilityId === row.facility.id
                    }
                    onOpen={() => openPreview(row.facility.id)}
                    setRef={(element) => {
                      if (element) {
                        tableRowFocusRefs.current.set(row.facility.id, element);
                      } else {
                        tableRowFocusRefs.current.delete(row.facility.id);
                      }
                    }}
                  />
                ))}
              </Table.Body>
            </Table>
          </TableCard.Root>

          <ul className="mt-4 flex flex-col gap-3 lg:hidden">
            {rows.map((row) => (
              <AdminCardRow
                key={row.facility.id}
                row={row}
                onOpen={() => openPreview(row.facility.id)}
                setRef={(element) => {
                  if (element) {
                    cardRowFocusRefs.current.set(row.facility.id, element);
                  } else {
                    cardRowFocusRefs.current.delete(row.facility.id);
                  }
                }}
              />
            ))}
          </ul>

          {pager}
        </div>

        {isDesktop && preview.status !== "idle" && (
          <aside
            className="hidden border-l border-secondary bg-primary px-4 py-6 lg:block"
            aria-label="Podgląd placówki"
          >
            {previewPanel}
          </aside>
        )}
      </div>

      {!isDesktop && preview.status !== "idle" && (
        <div
          className="fixed inset-0 z-50 flex bg-primary/45 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Podgląd placówki"
        >
          <div className="mt-12 max-h-[calc(100vh-3rem)] w-full overflow-auto bg-primary p-4 shadow-lg">
            {previewPanel}
          </div>
        </div>
      )}
    </div>
  );
}

type RowProps = {
  row: AdminFacilityRow;
  onOpen: () => void;
  setRef: (element: HTMLButtonElement | null) => void;
  isSelected?: boolean;
};

function AdminTableRow({ row, onOpen, setRef, isSelected }: RowProps) {
  const { facility } = row;
  const streetLine = facility.address?.trim() ? facility.address : STREET_FALLBACK;
  const companyLine = formatOwnerCompanyName(facility.companyName);

  return (
    <Table.Row className={isSelected ? "bg-secondary" : undefined}>
      <Table.Cell className="align-middle">
        <Button
          type="button"
          color="tertiary"
          size="sm"
          ref={setRef}
          className="h-auto w-full justify-start rounded-none px-0 py-0 font-semibold text-primary hover:bg-transparent"
          onClick={onOpen}
        >
          {facility.name}
          <div className="text-sm font-normal text-tertiary">{streetLine}</div>
        </Button>
      </Table.Cell>
      <Table.Cell className="align-middle">{facility.city ?? ""}</Table.Cell>
      <Table.Cell className="align-middle">{companyLine}</Table.Cell>
      <Table.Cell className="align-middle">
        {facility.isIncomplete && (
          <span className="inline-block rounded-full bg-warning-primary px-2 py-0.5 text-xs font-medium text-warning-primary">
            {INCOMPLETE_CHIP_LABEL}
          </span>
        )}
      </Table.Cell>
    </Table.Row>
  );
}

function AdminCardRow({ row, onOpen, setRef }: RowProps) {
  const { facility } = row;
  const streetLine = facility.address?.trim() ? facility.address : STREET_FALLBACK;
  const companyLine = formatOwnerCompanyName(facility.companyName);

  return (
    <li>
      <Button
        type="button"
        color="tertiary"
        size="md"
        ref={setRef}
        className="h-auto w-full justify-start rounded-lg border border-secondary bg-primary p-4 text-left text-primary"
        onClick={onOpen}
      >
        <div className="font-semibold">
          {facility.name}{" "}
          {facility.isIncomplete && (
            <span className="inline-block rounded-full bg-warning-primary px-2 py-0.5 text-xs font-medium text-warning-primary">
              {INCOMPLETE_CHIP_LABEL}
            </span>
          )}
        </div>
        <div>{facility.city ?? ""}</div>
        <div className="text-sm text-tertiary">{streetLine}</div>
        <div className="text-sm">{companyLine}</div>
      </Button>
    </li>
  );
}