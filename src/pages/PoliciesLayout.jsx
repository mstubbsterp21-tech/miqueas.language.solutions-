import { NavLink, Outlet, useLocation } from "react-router-dom";
const tabs=[{to:"/policies/clients",label:"Clients",title:"Client policies",description:"Booking, billing, cancellation and assignment expectations."},{to:"/policies/consumers",label:"Consumers",title:"Consumer access",description:"Communication preferences, interpreter requests and feedback."},{to:"/policies/interpreters",label:"Interpreters",title:"Interpreter policies",description:"Professional expectations, credentials and assignment conduct."}];
export default function PoliciesLayout({palette}) {
 const {pathname}=useLocation(); const current=tabs.find(t=>t.to===pathname)||tabs[0];
 return <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-14">
 <header className="border-b pb-6" style={{borderColor:palette.border}}><h1 className="text-4xl font-bold tracking-tight md:text-5xl" style={{color:palette.charcoal}}>{current.title}</h1><p className="mt-3 max-w-3xl text-base leading-7" style={{color:palette.body}}>{current.description}</p>
 <nav aria-label="Policy audience" className="mt-6 flex flex-wrap gap-2">{tabs.map(tab=><NavLink key={tab.to} to={tab.to} className="min-h-11 rounded-full border px-4 py-3 text-sm font-semibold" style={({isActive})=>({borderColor:isActive?palette.burgundy:palette.border,background:isActive?palette.burgundy:palette.white,color:isActive?"#fff":palette.charcoal})}>{tab.label}</NavLink>)}</nav></header>
 <div className="mt-7 md:mt-9"><Outlet /></div></div>
}
