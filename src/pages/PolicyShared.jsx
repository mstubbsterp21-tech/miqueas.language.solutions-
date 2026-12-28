import { ArrowDown, ArrowLeft, Info } from "lucide-react";
import { Link } from "react-router-dom";
import "./policy-guides.css";

export function PolicyGuide({ palette, audience, title, headline, description, photo, backTo, backLabel, groups, children }) {
  return (
    <article className={"mpg-guide mpg-" + audience} style={{ "--mpg-ink": palette.charcoal, "--mpg-body": palette.body, "--mpg-surface": palette.white, "--mpg-soft": palette.softGray, "--mpg-border": palette.border, "--mpg-accent": palette.brandText }}>
      <div className="mpg-frame">
        <Link className="mpg-back" to={backTo}><ArrowLeft size={17} aria-hidden="true" /> {backLabel}</Link>
        <header className="mpg-hero">
          <div className="mpg-hero-copy">
            <h1>{title}</h1>
            <p className="mpg-headline">{headline}</p>
            <p className="mpg-intro">{description}</p>
          </div>
          <div className="mpg-hero-media">
            <img src={photo} alt="" width="1440" height="960" fetchPriority="high" />
          </div>
        </header>
        <nav aria-label={title + " topics"} className="mpg-topics">
          <h2>Jump to a topic</h2>
          <div className="mpg-topic-grid">
            {groups.map(({ id, title: groupTitle, icon: Icon }) => (
              <Link to={"#" + id} className="mpg-topic" key={id}>
                <Icon size={26} strokeWidth={1.65} aria-hidden="true" />
                <span>{groupTitle}</span>
                <ArrowDown size={15} aria-hidden="true" className="mpg-topic-arrow" />
              </Link>
            ))}
          </div>
        </nav>
        <div className="mpg-content">{children}</div>
      </div>
    </article>
  );
}

export function PolicyGroup({ group, children }) {
  const Icon = group.icon;
  return (
    <section id={group.id} className="mpg-group" aria-labelledby={group.id + "-heading"}>
      <header className={"mpg-group-header" + (group.photo ? " mpg-group-with-photo" : "")}>
        <div className="mpg-group-title">
          <div className="mpg-group-icon"><Icon size={29} strokeWidth={1.55} aria-hidden="true" /></div>
          <h2 id={group.id + "-heading"}>{group.title}</h2>
        </div>
        {group.photo && <img src={group.photo} alt="" width="960" height="640" loading="lazy" />}
      </header>
      <div className="mpg-group-sections">{children}</div>
    </section>
  );
}

export function PolicySection({ palette, title, children }) {
  return (
    <section className="mpg-section" style={{ borderColor: palette.border }}>
      <h3 className="mpg-section-heading" style={{ color: palette.charcoal }}>{title}</h3>
      <div className="policy-copy mpg-copy min-w-0 space-y-4 text-sm leading-7 [overflow-wrap:anywhere] md:text-base" style={{ color: palette.body }}>
        {children}
      </div>
    </section>
  );
}

export function PolicyList({ items }) {
  return (
    <ul className="mpg-list">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true" className="mpg-list-dot" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PolicyCallout({ palette, title, children }) {
  return (
    <div
      className="mpg-callout"
      style={{ borderColor: `${palette.gold}55`, backgroundColor: `${palette.gold}0f` }}
    >
      {title && <div className="mb-2 flex items-center gap-2 font-bold" style={{ color: palette.charcoal }}><Info size={20} aria-hidden="true" className="shrink-0" />{title}</div>}
      <div className="text-sm leading-7 md:text-base" style={{ color: palette.body }}>{children}</div>
    </div>
  );
}

export function PolicyTable({ palette, columns, rows }) {
  return (
    <div className="mpg-policy-table min-w-0 overflow-hidden rounded-2xl border" style={{ borderColor: palette.border }}>
      <div className="space-y-3 p-3 sm:hidden">
        {rows.map((row, rowIndex) => (
          <dl key={rowIndex} className="min-w-0 space-y-3 rounded-xl border p-4" style={{ borderColor: palette.border, background: palette.white }}>
            {row.map((cell, cellIndex) => (
              <div key={cellIndex} className="min-w-0">
                <dt className="text-xs font-bold uppercase tracking-[0.12em]" style={{ color: palette.brandText }}>
                  {columns[cellIndex]}
                </dt>
                <dd className="mt-1 text-sm leading-6 [overflow-wrap:anywhere]" style={{ color: palette.body }}>
                  {cell}
                </dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
      <div className="hidden overflow-x-auto sm:block">
        <table className="min-w-full divide-y" style={{ borderColor: palette.border }}>
          <thead style={{ backgroundColor: palette.softGray }}>
            <tr>
              {columns.map((col) => (
                <th key={col} scope="col" className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.16em]" style={{ color: palette.charcoal }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: palette.border, background: palette.white }}>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td key={`${index}-${cellIndex}`} className="px-4 py-4 align-top text-sm leading-6" style={{ color: palette.body }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
