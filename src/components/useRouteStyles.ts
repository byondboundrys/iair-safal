import { useLayoutEffect } from 'react';
export function useRouteStyles(styles: readonly string[]){
  useLayoutEffect(()=>{
    const nodes=styles.map(css=>{const el=document.createElement('style');el.textContent=css;document.head.append(el);return el;});
    return ()=>nodes.forEach(el=>el.remove());
  },[...styles]);
}
