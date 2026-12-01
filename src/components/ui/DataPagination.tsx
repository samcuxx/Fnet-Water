"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function usePagination<T>(items: T[], initialPageSize = 20) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    totalItems,
    totalPages,
    paginatedItems,
    startItem,
    endItem,
  };
}

interface DataPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  startItem: number;
  endItem: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
}

export default function DataPagination({
  page,
  totalPages,
  totalItems,
  startItem,
  endItem,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [15, 25, 50, 100],
  itemLabel = "records",
}: DataPaginationProps) {
  if (totalItems === 0) return null;

  const pageNumbers: Array<number | "ellipsis-left" | "ellipsis-right"> = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (page > 3) pageNumbers.push("ellipsis-left");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pageNumbers.push(i);
    if (page < totalPages - 2) pageNumbers.push("ellipsis-right");
    pageNumbers.push(totalPages);
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-[#1C1C1E] rounded-2xl border border-[#E5E5EA]/70 dark:border-white/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
      <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 text-[12px] text-[#8E8E93]">
        <span>
          Showing{" "}
          <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
            {startItem}–{endItem}
          </span>{" "}
          of{" "}
          <span className="font-bold text-[#1C1C1E] dark:text-white tabular-nums">
            {totalItems}
          </span>{" "}
          {itemLabel}
        </span>

        {onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-medium">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="px-2 py-1 rounded-lg bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[12px] font-bold text-[#1C1C1E] dark:text-white outline-none cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center sm:justify-end gap-1 flex-wrap">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-[12px] font-semibold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white disabled:opacity-40 hover:opacity-85 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="size-3.5" />
            <span className="hidden xs:inline">Prev</span>
          </button>

          {pageNumbers.map((entry) =>
            typeof entry === "string" ? (
              <span
                key={entry}
                className="px-1.5 text-[12px] font-bold text-[#8E8E93] select-none"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                className={`min-w-[32px] h-8 px-2 rounded-full text-[12px] font-bold tabular-nums transition cursor-pointer ${
                  entry === page
                    ? "bg-[#007AFF] dark:bg-[#0A84FF] text-white shadow-sm"
                    : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white hover:opacity-85"
                }`}
              >
                {entry}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-[12px] font-semibold bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white disabled:opacity-40 hover:opacity-85 transition cursor-pointer disabled:cursor-not-allowed"
          >
            <span className="hidden xs:inline">Next</span>
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
