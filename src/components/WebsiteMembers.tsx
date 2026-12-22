import { usePublicData } from '../services/publicCatalogue';
import './website-members.css';

type Section = 'GOVERNING'|'ACADEMIC_LEADERSHIP'|'ACADEMIC_FACULTY'|'INDUSTRY';
type Member = {id:string;section:Section;name:string;designation:string;roleLabel:string;linkedinUrl:string|null;photoUrl:string|null;position:number};
function useMembers(section?:Section) {
  return usePublicData<{items:Member[]}>(section?'members?section='+section:'members');
}
function State({error,loading,empty}:{error?:string;loading:boolean;empty:boolean}) {
  return error?<p className="website-member-state" role="alert">Member information is temporarily unavailable. Please try again later.</p>:loading?<p className="website-member-state" role="status">Loading members…</p>:empty?<p className="website-member-state">No members to display.</p>:null;
}
function Photo({member}:{member:Member}){
  return member.photoUrl?<img src={member.photoUrl} alt={member.name} loading="lazy" onError={e=>{e.currentTarget.style.display='none';e.currentTarget.parentElement?.classList.add('website-photo-missing');}}/>:<i className="fa-regular fa-user website-photo-icon" aria-hidden="true"/>;
}
function rows<T>(items:T[],sizes:number[],rest:number){
  const result:T[][]=[];let start=0;
  for(const size of sizes){if(start>=items.length)break;result.push(items.slice(start,start+size));start+=size;}
  while(start<items.length){result.push(items.slice(start,start+rest));start+=rest;}
  return result;
}
export function GoverningMembers(){
  const {data,error}=useMembers('GOVERNING');const items=data?.items??[];
  return <section className="leadership-section"><div className="leadership-container"><div className="leaders-grid website-member-content">
    <State error={error} loading={!data} empty={!items.length}/>
    {rows(items,[2,3],5).map((group,i)=><div key={i} className={`leaders-row ${i===0?'row-two':i===1?'row-three':group.length===1?'row-one':'row-five'}`}>
      {group.map(m=><div className="leader-card" key={m.id}><div className="leader-image"><Photo member={m}/></div><div className="leader-content"><h3>{m.name}</h3><div className="leader-divider"/><p>{m.designation}</p></div></div>)}
    </div>)}
  </div></div></section>;
}
export function AcademicMembers(){
  const {data,error}=useMembers();
  const leadership=data?.items.filter(m=>m.section==='ACADEMIC_LEADERSHIP')??[];
  const faculty=data?.items.filter(m=>m.section==='ACADEMIC_FACULTY')??[];
  const size=Math.max(1,Math.floor(faculty.length/5));
  const groups=rows(faculty,Array.from({length:5},(_,i)=>size+(i<faculty.length%5?1:0)),size);
  return <>
    <section className="council-leadership-section"><div className="council-wrapper"><div className="council-title"><h2>COUNCIL<br/> LEADERSHIP</h2><span/></div><div className="council-members website-member-content">
      <State error={error} loading={!data} empty={!leadership.length}/>
      {leadership.map((m,i)=><div className="council-member" key={m.id}><div className="member-image"><Photo member={m}/></div><div className="member-info"><h4 style={i===0?{marginTop:'-10px'}:undefined}>{m.name}</h4><p>{m.designation}</p>{m.roleLabel&&<span className={i===0?'member':undefined}>{m.roleLabel}</span>}</div></div>)}
    </div></div></section>
    <section className="faculty-section"><div className="faculty-heading"><div className="faculty-heading-icon"><i className="fa-solid fa-user-tie"/></div><h2>FACULTY MEMBERS</h2><span className="heading-line"/></div><div className="faculty-grid website-member-content">
      <State error={error} loading={!data} empty={!faculty.length}/>
      {groups.map((group,i)=><div className="faculty-column" key={i}>{group.map(m=><div className="faculty-member" key={m.id}><div className="faculty-icon"><Photo member={m}/></div><div className="faculty-info"><h4>{m.name}</h4><p>{m.designation}</p></div></div>)}</div>)}
    </div></section>
  </>;
}
export function IndustryMembers(){
  const {data,error}=useMembers('INDUSTRY');const items=data?.items??[];
  return <section className="advisory-board-section"><div className="advisory-container"><div className="advisory-heading"/><div className="advisory-grid website-member-content">
    <State error={error} loading={!data} empty={!items.length}/>
    {items.map(m=><div className="advisor-card" key={m.id}><div className="advisor-img"><Photo member={m}/></div><h3>{m.name}</h3><p>{m.designation}</p>{m.linkedinUrl&&/^https:\/\/(?:[a-z]{2,3}\.|www\.)?linkedin\.com\//i.test(m.linkedinUrl)&&<a href={m.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={m.name+' on LinkedIn'}><i className="bi bi-linkedin"/></a>}</div>)}
  </div></div></section>;
}
