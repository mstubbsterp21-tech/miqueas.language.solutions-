import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Modal, formatDate } from "./ui";
import { zonedInputValue, getPortalTimeZone } from "./timezones";

export function WorkspaceSearch({ largeText, setLargeText, open, setOpen, navigation, navigate, role, data }) {

  const [query,setQuery] = useState("");
  const close = () => { setOpen(false); setQuery(""); };
  const { workspace, app, actions } = data || {};
  const items = navigation.map(([key,label]) => [label, "Page", () => navigate(key)]);
  if (open && actions) {
    for (const item of app?.assignments || workspace?.[role]?.assignments || []) {
      items.push([[item.service_type, item.delivery_mode, formatDate(item.start_at)].filter(Boolean).join(" · "), "Service", () => actions.openAssignment(item)]);
    }
    if (role === "admin") {
      for (const client of workspace.admin?.clients || []) items.push([client.organization_name || client.email,"Client",()=>actions.openClient(client)]);
      for (const person of workspace.admin?.interpreters || []) if(person.roster_status!=="removed") items.push([[person.first_name,person.last_name].filter(Boolean).join(" ") || person.email,"Interpreter",()=>actions.openInterpreter(person)]);
    }
  }
  const results = items.filter(([name,type]) => (name+" "+type).toLowerCase().includes(query.trim().toLowerCase())).slice(0,30);
  return <>
    <Modal open={open} close={close} title="Search workspace" center>
      <input type="search" className="desk-field" data-initial-focus aria-label="Find pages or records" placeholder="Find pages or records" value={query} onChange={e=>setQuery(e.target.value)}/>
      <button type="button" className="desk-result" aria-pressed={largeText} onClick={()=>setLargeText(!largeText)}>Larger text<small>{largeText?"On":"Off"}</small></button>
      <div className="mt-3">{results.map(([name,type,go],i)=><button type="button" className="desk-result" key={i} onClick={()=>{close();go()}}>{name}<small>{type}</small></button>)}
      {!results.length && <p role="status">No matches in this workspace.</p>}</div>
    </Modal>
  </>;
}

export function Week({ items, open }) {
  const [offset,setOffset] = useState(0);
  const today = zonedInputValue(new Date(), getPortalTimeZone()).slice(0,10);
  const base = new Date(today+"T12:00:00Z");
  base.setUTCDate(base.getUTCDate() - (base.getUTCDay()+6)%7 + offset*7);
  const days = Array.from({length:7},(_,i)=>new Date(base.getTime()+i*86400000));
  const local = d=>zonedInputValue(d).slice(0,10);
  const week = items.filter(a=>a.start_at && local(a.start_at)>=days[0].toISOString().slice(0,10) && local(a.start_at)<=days[6].toISOString().slice(0,10));
  return <section className="desk-week" aria-label="Weekly assignments">
    <div className="flex items-center justify-between gap-2">
      <button type="button" aria-label="Previous week" onClick={()=>setOffset(offset-1)}><ChevronLeft size={18}/></button>
      <button type="button" aria-label="Return to current week" onClick={()=>setOffset(0)}>Week of {base.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"})}</button>
      <button type="button" aria-label="Next week" onClick={()=>setOffset(offset+1)}><ChevronRight size={18}/></button>
    </div>
    <div className="grid grid-cols-7 gap-1">{days.map(day=>{
      const date=day.toISOString().slice(0,10);
      const count=week.filter(a=>local(a.start_at)===date).length;
      return <div key={date} aria-current={date===today?"date":undefined} className="desk-day"><small>{day.toLocaleDateString("en-US",{weekday:"short",timeZone:"UTC"})}</small>{day.getUTCDate()}<span>{count || "–"}</span></div>
    })}</div>
    <div aria-live="polite">{week.map(a=><button type="button" key={a.id} className="desk-result" onClick={()=>open(a)}>{a.service_type || "Service"}<small>{formatDate(a.start_at)}</small></button>)}{!week.length && <p className="py-3 text-sm">No assignments this week.</p>}</div>
  </section>
}
