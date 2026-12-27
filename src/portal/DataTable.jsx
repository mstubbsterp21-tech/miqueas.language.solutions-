import { useId, useState } from "react";
import { ArrowLeft, ArrowRight, Columns3, WrapText } from "lucide-react";

const pageSizes = [25, 50, 100];

export function DataTable({ label, rows, columns, rowKey = (row) => row.id }) {
  const id = useId();
  const [wrap, setWrap] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [hidden, setHidden] = useState([]);
  const [pageSize, setPageSize] = useState(25);
  const [position, setPosition] = useState({ rows, page: 0 });
  const visible = columns.filter((column) => column.required || !hidden.includes(column.key));
  const tableWidth = visible.reduce((sum, column) => sum + column.width, 0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = position.rows === rows ? Math.min(position.page, pages - 1) : 0;
  const start = page * pageSize;
  const records = rows.slice(start, start + pageSize);
  const go = (next) => setPosition({ rows, page: Math.max(0, Math.min(next, pages - 1)) });

  function toggleColumn(key) {
    setHidden((current) => current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]);
  }

  return (
    <section className="mls-data-table" aria-label={label} data-wrap={wrap ? "true" : "false"}>
      <div className="mls-table-toolbar">
        <div className="mls-table-count" aria-live="polite"><strong>{rows.length.toLocaleString()}</strong> {rows.length === 1 ? "record" : "records"}</div>
        <div className="mls-table-controls">
          <button type="button" className="mls-table-control" aria-pressed={wrap} onClick={() => setWrap((value) => !value)}><WrapText size={16} /> Wrap text</button>
          <button type="button" className="mls-table-control" aria-expanded={showColumns} aria-controls={id} onClick={() => setShowColumns((value) => !value)}><Columns3 size={16} /> Columns{hidden.length ? ` (${visible.length})` : ""}</button>
        </div>
      </div>
      {showColumns && <div className="mls-table-column-panel" id={id}>
        <div className="mls-table-column-heading"><strong>Visible columns</strong><button type="button" className="mls-table-link" onClick={() => setHidden([])}>Show all</button></div>
        <div className="mls-table-column-options">{columns.filter((column) => !column.required).map((column) => <label key={column.key}><input type="checkbox" checked={!hidden.includes(column.key)} onChange={() => toggleColumn(column.key)} />{column.label}</label>)}</div>
      </div>}
      <div className="mls-table-scroll" role="region" tabIndex={0} aria-label={`${label}, scroll to view additional columns`}>
        <table style={{ minWidth: tableWidth, width: `max(100%, ${tableWidth}px)` }} aria-label={label}>
          <colgroup>{visible.map((column) => <col key={column.key} style={{ width: column.width }} />)}</colgroup>
          <thead><tr>{visible.map((column) => <th scope="col" key={column.key} data-pinned={column.pinned} data-align={column.align}>{column.label}</th>)}</tr></thead>
          <tbody>{!records.length && <tr><td colSpan={Math.max(visible.length, 1)} className="mls-table-empty">No matching records.</td></tr>}{records.map((row) => <tr key={rowKey(row)}>{visible.map((column) => {
            const value = column.value?.(row);
            const Cell = column.pinned === "start" ? "th" : "td";
            return <Cell key={column.key} scope={column.pinned === "start" ? "row" : undefined} data-pinned={column.pinned} data-align={column.align}>
              {column.render ? column.render(row) : <span className="mls-table-value" title={String(value ?? "")}>{value == null || value === "" ? "—" : String(value)}</span>}
            </Cell>;
          })}</tr>)}</tbody>
        </table>
      </div>
      <div className="mls-table-footer">
        <span aria-live="polite">{rows.length ? `${start + 1}–${Math.min(start + pageSize, rows.length)} of ${rows.length}` : "0 records"}</span>
        <div className="mls-table-controls">
          <label className="mls-table-page-size">Rows <select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); go(0); }}>{pageSizes.map((size) => <option key={size}>{size}</option>)}</select></label>
          <button type="button" className="mls-table-control mls-table-page" aria-label="Previous page" disabled={page === 0} onClick={() => go(page - 1)}><ArrowLeft size={16} /></button>
          <span className="mls-table-page-number" aria-live="polite">{page + 1} / {pages}</span>
          <button type="button" className="mls-table-control mls-table-page" aria-label="Next page" disabled={page + 1 >= pages} onClick={() => go(page + 1)}><ArrowRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}
