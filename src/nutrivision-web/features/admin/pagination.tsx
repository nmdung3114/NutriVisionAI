import { Button } from "@/components/ui/button";

export function Pagination({ page, totalPages, total, onPage }: { page: number; totalPages: number; total: number; onPage: (p: number) => void }) {
  return (
    <nav aria-label="Phân trang" className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3.5">
      <span className="text-sm text-pencil">
        Tổng <b className="tabular-nums text-ink">{total.toLocaleString("vi-VN")}</b> bản ghi
      </span>
      <div className="flex items-center gap-2.5">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          ‹ Trước
        </Button>
        <span className="text-sm font-medium tabular-nums text-ink">
          Trang {page} / {Math.max(totalPages, 1)}
        </span>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Sau ›
        </Button>
      </div>
    </nav>
  );
}
