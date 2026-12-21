import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

interface PaginationProps {
  page: number;
  pageSize: number;
  total?: number;
  itemCount: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, itemCount, onPageChange }: PaginationProps) {
  const hasPrev = page > 1;
  const totalPages = total !== undefined ? Math.max(1, Math.ceil(total / pageSize)) : undefined;
  const hasNext = totalPages !== undefined ? page < totalPages : itemCount >= pageSize;

  if (!hasPrev && !hasNext) return null;

  return (
    <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Pagination">
      <span className="text-sm text-ink-2 tabular-nums">
        Page {page}
        {totalPages !== undefined ? ` of ${totalPages}` : ""}
      </span>
      <div className="flex items-center gap-2">
        <Button size="sm" disabled={!hasPrev} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
          Previous
        </Button>
        <Button size="sm" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          Next
          <ChevronRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

