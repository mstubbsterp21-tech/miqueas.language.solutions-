import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const focusTarget = (target) => {
  if (!target) return;
  if (!target.matches('a,button,input,select,textarea,summary,[tabindex]')) target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
};

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const navigation = useNavigationType();
  const positions = useRef(new Map());
  const initial = useRef(true);
  useEffect(() => {
    const old = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = old; };
  }, []);
  useEffect(() => {
    const wasInitial = initial.current;
    initial.current = false;
    const saved = navigation === 'POP' ? positions.current.get(key) : undefined;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { id = hash.slice(1); }
    let observer, timer, frame, active = true, settled = false;
    const track = () => { if (settled) positions.current.set(key, window.scrollY); };
    const settle = () => {
      if (!active || settled) return settled;
      const main = document.querySelector('main[data-mls-page]');
      const portal = /^\/(?:portal|login|admin)(?:\/|$|\.)/.test(pathname);
      if ((!main || main.dataset.mlsPage !== pathname || !main.querySelector('h1')) && !portal) return false;
      const target = id && document.getElementById(id);
      if (id && !target && saved === undefined) return false;
      if (saved !== undefined) window.scrollTo({top:saved, left:0, behavior:'instant'});
      else if (target) {
        if (target.tagName === 'DETAILS') target.open = true;
        target.scrollIntoView({behavior:'instant',block:'start'});
        focusTarget(target.querySelector('h1,h2,h3,summary') || target);
      } else {
        window.scrollTo({top:0,left:0,behavior:'instant'});
        if (!wasInitial && !portal) focusTarget(main?.querySelector('h1'));
      }
      settled = true;
      track(); observer?.disconnect(); window.clearTimeout(timer); return true;
    };
    frame = requestAnimationFrame(() => {
      if (settle()) return;
      observer = new MutationObserver(settle);
      observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-mls-page']});
      timer=window.setTimeout(()=>{observer?.disconnect();if(!settle()){settled=true;window.scrollTo({top:0,left:0,behavior:'instant'});track();}},4000);
    });
    window.addEventListener('scroll',track,{passive:true});
    return ()=>{active=false;cancelAnimationFrame(frame);observer?.disconnect();clearTimeout(timer);window.removeEventListener('scroll',track);};
  },[pathname,hash,key,navigation]);
  return null;
}
