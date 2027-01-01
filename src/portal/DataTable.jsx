import { useId, useState } from "react";
import { ArrowLeft, ArrowRight, Columns3 } from "lucide-react";

const pageSizes = [25, 50, 100];

export function DataTable({ label, rows, columns, onOpen, owner, rowKey = (row) => row.id }) {
  const id = useId();
  const [showColumns, setShowColumns] = useState(false);
  const [hidden, setHidden] = useState([]);
  const [pageSize, setPageSize] = useState(25);
  const [position, setPosition] = useState({ rows, page: 0 });
  const [sort,setSort] = useState({});
  const [widths,setWidths] = useState({});
  const [compact,setCompact] = useState(false);
  const [selected,setSelected] = useState([]);
  const [onlySelected,setOnlySelected] = useState(false);
  const [notice,setNotice] = useState("");
  const viewKey = owner && "mls:table:v1:"+owner+":"+label;
  function preferences(save) {
    try {
      if (save) {
        localStorage.setItem(viewKey,JSON.stringify({sort,widths,compact,pageSize,hidden}));
        setNotice("View saved on this device.");
      } else {
        const view = JSON.parse(localStorage.getItem(viewKey));
        if (!view) return setNotice("No saved view on this device.");
        setWidths(view.widths); setSort(view.sort); setCompact(view.compact);
        setPageSize(view.pageSize); setHidden(view.hidden); go(0);
        setNotice("View restored.");
      }
    } catch { setNotice("View storage unavailable."); }
  }
  const visible = columns.filter(column=>column.required || !hidden.includes(column.key)).map(column=>({...column,width:widths[column.key] || column.width}));
  const chosen = rows.filter(row=>selected.includes(rowKey(row)));
  const sorted = onlySelected ? [...chosen] : [...rows];
  const column = columns.find(c=>c.key===sort.key);
  if (column?.value) sorted.sort((a,b)=>{
    const x=column.value(a) ?? "", y=column.value(b) ?? "";
    return (sort.desc?-1:1)*(typeof x === "number" && typeof y === "number" ? x-y : String(x).localeCompare(String(y), "en", {numeric:true,sensitivity:"base"}));
  });
  const changeSort = key=>{setSort({key,desc:sort.key===key && !sort.desc});go(0)};
  function toggle(row) {
    const key = rowKey(row);
    const removing = selected.includes(key);
    if (onlySelected && removing && chosen.length === 1) setOnlySelected(false);
    setSelected(removing ? selected.filter(id => id !== key) : [...selected, key]);
  }
  const tableWidth = visible.reduce((sum, column) => sum + column.width, 0);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = position.rows === rows ? Math.min(position.page, pages - 1) : 0;
  const start = page * pageSize;
  const records = sorted.slice(start, start + pageSize);
  const go = (next) => setPosition({ rows, page: Math.max(0, Math.min(next, pages - 1)) });

  function toggleColumn(key) {
    setHidden((current) => current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key]);
  }

  return (
    <section className="mls-data-table" aria-label={label} data-density={compact?"compact":"comfortable"} data-wrap="true">
      <div className="mls-table-toolbar">
        <div className="mls-table-count" aria-live="polite"><strong>{sorted.length.toLocaleString()}</strong> {sorted.length === 1 ? "record" : "records"}</div>
        <div className="mls-table-controls">
      <div className="desk-options">
        {records.length > 1 && !onlySelected && <button type="button" onClick={()=>setSelected([...new Set([...selected,...records.map(rowKey)])])}>Select page</button>}
        {(selected.length>0 || onlySelected) && <><button type="button" aria-pressed={onlySelected} onClick={()=>{setOnlySelected(!onlySelected);go(0)}}>{onlySelected?"Show all rows":"Review selected ("+chosen.length+")"}</button>
        <button type="button" onClick={()=>{setOnlySelected(false);setSelected([])}}>Clear selection</button></>}
      </div>
          <button type="button" className="mls-table-control" aria-expanded={showColumns} aria-controls={id} onClick={() => setShowColumns((value) => !value)}><Columns3 size={16} /> View{hidden.length ? ` (${visible.length})` : ""}</button>
        </div>
      </div>
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {showColumns && <div className="mls-table-column-panel" id={id}>
        <div className="mls-table-controls">          <button type="button" className="mls-table-control" aria-pressed={compact} onClick={()=>setCompact(!compact)}>Compact</button>
          {owner && <><button type="button" className="mls-table-control" onClick={()=>preferences(true)}>Save view</button><button type="button" className="mls-table-control" onClick={()=>preferences(false)}>Load view</button></>}
</div>
        <div className="mls-table-column-heading"><strong>Visible columns</strong><button type="button" className="mls-table-link" onClick={() => setHidden([])}>Show all</button></div>
        <div className="mls-table-column-options">{columns.filter((column) => !column.required).map((column) => <label key={column.key}><input type="checkbox" checked={!hidden.includes(column.key)} onChange={() => toggleColumn(column.key)} />{column.label}</label>)}</div>
        <details><summary>Column widths</summary><div className="mls-table-column-options">{visible.map(c=><label key={c.key}>{c.label}<input type="range" min="108" max="520" step="4" value={c.width} onChange={e=>setWidths({...widths,[c.key]:Number(e.target.value)})}/></label>)}</div></details>
      </div>}
      <div className="mls-table-scroll" role="region" tabIndex={0} aria-label={`${label}, scroll to view additional columns`}>
        <table style={{ minWidth: tableWidth, width: `max(100%, ${tableWidth}px)` }} aria-label={label}>
          <colgroup>{visible.map((column) => <col key={column.key} style={{ width: column.width }} />)}</colgroup>
          <thead><tr>{visible.map((column) => <th scope="col" key={column.key} data-pinned={column.pinned} data-align={column.align} aria-sort={sort.key===column.key?(sort.desc?"descending":"ascending"):undefined}>{column.value?<button type="button" onClick={()=>changeSort(column.key)}>{column.label} <span aria-hidden="true">{sort.key===column.key?(sort.desc?"↓":"↑"):"↕"}</span></button>:column.label}</th>)}</tr></thead>
          <tbody>{!records.length && <tr><td colSpan={Math.max(visible.length, 1)} className="mls-table-empty">No matching records.</td></tr>}{records.map((row) => <tr key={rowKey(row)} data-selected={selected.includes(rowKey(row))} onClick={e=>{if(!e.target.closest("button,input,a,label,select") && !window.getSelection()?.toString()) onOpen?.(row)}}>{visible.map((column) => {
            const value = column.value?.(row);
            const Cell = column.pinned === "start" ? "th" : "td";
            return <Cell key={column.key} scope={column.pinned === "start" ? "row" : undefined} data-pinned={column.pinned} data-align={column.align}>
              {column.pinned==="start" && <input type="checkbox" className="mr-2" aria-label={"Select "+value} checked={selected.includes(rowKey(row))} onChange={()=>toggle(row)}/>}
              {column.render ? column.render(row) : <span className="mls-table-value" title={String(value ?? "")}>{value == null || value === "" ? "—" : String(value)}</span>}
            </Cell>;
          })}</tr>)}</tbody>
        </table>
      </div>
      {sorted.length > pageSizes[0] && <div className="mls-table-footer">
        <span aria-live="polite">{sorted.length ? `${start + 1}–${Math.min(start + pageSize, sorted.length)} of ${sorted.length}` : "0 records"}</span>
        <div className="mls-table-controls">
          <label className="mls-table-page-size">Rows <select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); go(0); }}>{pageSizes.map((size) => <option key={size}>{size}</option>)}</select></label>
          <button type="button" className="mls-table-control mls-table-page" aria-label="Previous page" disabled={page === 0} onClick={() => go(page - 1)}><ArrowLeft size={16} /></button>
          <span className="mls-table-page-number" aria-live="polite">{page + 1} / {pages}</span>
          <button type="button" className="mls-table-control mls-table-page" aria-label="Next page" disabled={page + 1 >= pages} onClick={() => go(page + 1)}><ArrowRight size={16} /></button>
        </div>
      </div>}
    </section>
  );
}
