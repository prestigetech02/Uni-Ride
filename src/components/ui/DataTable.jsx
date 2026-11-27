import { Card } from "./Card";
import { EmptyState, ErrorState, LoadingState } from "./states";
import { Pagination } from "./Pagination";
import { cn } from "./cn";

/**
 * columns: [{ key: "name", header: "Name", render?: (row) => node, className?: "..." }]
 * rows: array from the API "results" field
 * pagination: { page, pageSize, count, onPageChange }  (count comes from the API response)
 * empty: { title, message, action }  (each list needs its own empty message)
 */
export function DataTable({
  columns,
  rows = [],
  getRowId = (row) => row.id,
  loading = false,
  error = null,
  onRetry,
  empty = { title: "Nothing here yet" },
  pagination,
}) {
  let body;
  if (loading) body = <LoadingState />;
  else if (error) body = <ErrorState error={error} onRetry={onRetry} />;
  else if (rows.length === 0) body = <EmptyState {...empty} />;
  else {
    body = (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface">
              {columns.map((col) => (
                <th key={col.key} scope="col" className={cn("px-4 py-3 font-semibold text-ink-soft", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getRowId(row)} className="border-b border-line last:border-b-0">
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 py-3 align-middle text-ink", col.className)}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      {body}
      {!loading && !error && pagination && <Pagination {...pagination} />}
    </Card>
  );
}
