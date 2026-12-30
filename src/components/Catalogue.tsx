import { Link } from 'react-router-dom';
import { CatalogueSkeleton } from './Skeletons';
import { usePublicData, duration, type PublicCourse } from '../services/publicCatalogue';
import SiteLink from "./SiteLink";
import { useEffect, useState } from 'react';
import { streamLabels, streamGlyphs, type Course } from '../data/courses';
const currency = (n:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
type Card = Omit<Course,'price'> & { price:number|null; durationText?:string; thumbnailUrl?:string|null; live?:boolean };
function Cards({records,loading,error}:{records:Card[];loading?:boolean;error?:string}){
  const [courseTab,setCourseTab]=useState<'all'|'free'>('all');
  const [query,setQuery]=useState(''); const [streams,setStreams]=useState<string[]>([]); const [page,setPage]=useState(1); const [size,setSize]=useState(8); const [saved,setSaved]=useState<string[]>([]);
  const filtered=records.filter(c=>(courseTab==='all'||(c.live===true&&c.price===0))&&(!streams.length||streams.includes(c.stream))&&`${c.title} ${c.desc} ${streamLabels[c.stream]??''}`.toLowerCase().includes(query.toLowerCase()));
  const pages=Math.max(1,Math.ceil(filtered.length/size));
  useEffect(()=>{
    const root=document.getElementById('explore-courses'); if(!root)return;
    const search=root.querySelector<HTMLInputElement>('#ecSearchInput'); const checks=Array.from(root.querySelectorAll<HTMLInputElement>('input[data-filter="stream"]'));
    function clear(){if(search)search.value='';checks.forEach(x=>x.checked=x.value==='all');setQuery('');setStreams([]);setPage(1);}
    function change(e:Event){const t=e.target;if(t===search){setQuery(search?.value??'');setPage(1);}else if(t instanceof HTMLInputElement&&checks.includes(t)){const all=checks.find(x=>x.value==='all');if(t.value==='all'&&t.checked)checks.forEach(x=>{if(x!==t)x.checked=false;});const selected=checks.filter(x=>x.checked&&x.value!=='all').map(x=>x.value);if(all)all.checked=!selected.length;setStreams(selected);setPage(1);}}
    function click(e:Event){
      const t=(e.target as Element).closest<HTMLButtonElement>('button');
      if(!t)return;
      if(t.matches('#ecTabs [data-tab]')){
        const next=t.dataset.tab;
        if(next==='all'||next==='free'){setCourseTab(next);setPage(1);}
        return;
      }
      if(t.id==='ecClearAll'||t.id==='ecEmptyReset'){clear();}
      if(t.dataset.perPage){setSize(Number(t.dataset.perPage));setPage(1);root?.querySelectorAll('[data-per-page]').forEach(x=>x.classList.toggle('active',x===t));}
    }
    root.addEventListener('input',change);root.addEventListener('click',click);return()=>{root.removeEventListener('input',change);root.removeEventListener('click',click);};
  },[]);
  useEffect(()=>{
    const buttons=document.querySelectorAll<HTMLButtonElement>('#ecTabs [data-tab]');
    buttons.forEach(button=>{
      const selected=button.dataset.tab===courseTab;
      button.classList.toggle('active',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
  },[courseTab]);
  useEffect(()=>{const count=document.getElementById('ecResultsCount');if(count)count.textContent=loading?'Loading courses…':error?'Catalogue unavailable':`Showing ${filtered.length} course${filtered.length===1?'':'s'}`;document.getElementById('ecEmptyState')?.classList.toggle('d-none',!!loading||!!error||filtered.length!==0);const per=document.getElementById('ecPerPageValue');if(per)per.textContent=String(size);},[filtered.length,size,loading,error]);
  return <>{error&&<p role="alert">{error}</p>}{loading&&<CatalogueSkeleton/>}<div id="ecCourseGrid" className="row g-4 ec-course-grid">{filtered.slice((page-1)*size,page*size).map(c=><div className="col-12 col-md-6 col-xxl-4 ec-card-col" key={c.url}><article className="ec-card"><div className="ec-card-image"><button type="button" className="ec-wishlist" aria-label={saved.includes(c.url)?'Remove from wishlist':'Save to wishlist'} aria-pressed={saved.includes(c.url)} onClick={()=>setSaved(old=>old.includes(c.url)?old.filter(x=>x!==c.url):[...old,c.url])}><i className={`bi ${saved.includes(c.url)?'bi-heart-fill':'bi-heart'}`}/></button><span className="ec-badge">{streamLabels[c.stream]??c.stream}</span>{c.thumbnailUrl?<img src={c.thumbnailUrl} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<i className={`ec-card-glyph bi ${streamGlyphs[c.stream]??'bi-mortarboard'}`}/>}</div><div className="ec-card-body"><h3 className="ec-card-title">{c.title}</h3><p className="ec-card-desc">{c.desc}</p><div className="ec-card-meta"><span><i className="bi bi-clock"/> {c.durationText??`${c.weeks} Weeks`}</span>{c.level&&<span><i className="bi bi-bar-chart"/> {c.level}</span>}{c.mode&&<span style={{flexBasis:"100%"}}><i className="bi bi-broadcast"/> {c.mode}</span>}</div><div className="ec-card-footer"><span className="ec-card-price">{c.price===null?"Fee to be announced":c.live&&c.price===0?"Free":currency(c.price)}</span>{c.live?<Link className="ec-course-link ec-view-btn" to={c.url}>View Course <i className="bi bi-arrow-right"/></Link>:<SiteLink className="ec-course-link ec-view-btn" href={c.url}>View Course <i className="bi bi-arrow-right"/></SiteLink>}</div></div></article></div>)}</div>{filtered.length>0&&<nav className="migration-pagination" aria-label="Catalogue pages"><button type="button" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button>{Array.from({length:pages},(_,i)=><button key={i} type="button" aria-current={page===i+1?'page':undefined} onClick={()=>setPage(i+1)}>{i+1}</button>)}<button type="button" disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</button></nav>}</>;
}
function LiveResults(){
  const {data,error}=usePublicData<{items:PublicCourse[]}>('courses');
  const records:Card[]=(data?.items??[]).map(c=>({title:c.title,stream:c.stream??'',tab:'',level:'Hybrid',weeks:0,mode:'Live + LMS',price:c.websiteFeePaise==null?null:(c.websiteFeePaise+Math.round(c.websiteFeePaise*18/100))/100,desc:c.description??'',url:'/courses/'+encodeURIComponent(c.slug),durationText:duration(c),thumbnailUrl:c.thumbnailUrl,live:true}));
  return <Cards records={records} loading={!data&&!error} error={error}/>;
}
export function CatalogueResults(){
  return <LiveResults/>;
}
export function RecommendationResults(){
 const {data,error}=usePublicData<{items:PublicCourse[]}>('courses');

 const [query,setQuery]=useState('');
 useEffect(()=>{const search=document.querySelector<HTMLInputElement>('#degreeSearch');const root=document.getElementById('ai-course-finder');if(!root)return;const onInput=()=>setQuery(search?.value??'');const onClick=(e:Event)=>{const button=(e.target as Element).closest('.btnCourse');if(!button)return;const map:Record<string,string>={btn1:'engineering',btn2:'healthcare',btn3:'business',btn4:'finance',btn5:'law',btn6:'agriculture'};const q=map[button.id]??button.textContent?.trim()??'';if(search)search.value=q;setQuery(q);};search?.addEventListener('input',onInput);root.addEventListener('click',onClick);return()=>{search?.removeEventListener('input',onInput);root.removeEventListener('click',onClick);};},[]);
 const results=query.trim().length<2?[]:(data?.items??[]).filter(c=>`${c.title} ${c.description??''} ${c.stream??''} ${streamLabels[c.stream??'']??''}`.toLowerCase().includes(query.trim().toLowerCase()));
 return <ul className="recommend-timeline" id="recommendationList">{results.length?results.map(c=><li key={c.id}><span className="timeline-icon"><i className="bi bi-mortarboard"/></span><span className="timeline-text"><Link className="timeline-title" to={'/courses/'+encodeURIComponent(c.slug)}>{c.title}</Link></span></li>):<li className="no-connector"><span className="timeline-text">{error??(!data?'Loading courses…':query.trim().length<2?'Enter a discipline or select a stream.':'No matching published programme.')}</span></li>}</ul>;
}
