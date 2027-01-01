import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { duration, usePublicData, type PublicCourse, type PublicDetail } from '../services/publicCatalogue';
import { courses, streamLabels } from '../data/courses';
import { useRouteStyles } from './useRouteStyles';
import originalCss from '../styles/Pagesafal_AgricultureTrack.css?inline';
import businessCss from '../styles/Pagesafal_AiforBusinessTrack.css?inline';
import financeCss from '../styles/Pagesafal_FinanceFintechTrack.css?inline';
import journalismCss from '../styles/Pagesafal_CommunicationJournalismTrack.css?inline';
import adjustments from '../styles/LiveCourse.css?inline';
import { CourseDetailSkeleton } from './Skeletons';

const banners: Record<string,string> = {
 business:'business-management-banner-hero.webp', finance:'FINANCE-FINTECH-banner-hero.webp',
 commerce:'account-commerce-banner-hero.webp', engineering:'Engineering-technology-banner.webp',
 agriculture:'Agriculture-banner.webp', education:'Education-learning-banner-web.webp',
 healthcare:'Healthcare- Medical-Sciences-banner.webp', law:'Law-Governance-banner.webp',
 journalism:'Media-Communication-banner.webp', hospitality:'Hospitality-Tourism-banner.webp',
 science:'Scientific-research-banner.webp',
};
const advisorUrl='https://calendar.google.com/appointments/schedules/AcZssZ1MpxhV1lTuLS5khv6ELqMyCs3QrFHy-j-oozYfrmfYwMxmnvHjtB3hSN_FcTZRPWjfpYDHZkyK';
const icons=['bi-clipboard-check','bi-shield-check','bi-lightbulb','bi-person','bi-person-workspace'];
const money=(paise:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(paise/100);
const Icon=({name}:{name:string})=><i className={`bi ${name}`} aria-hidden="true"/>;
const catalogue='/safal/exploreaicourses';

export const legacyCoursePaths=new Set(courses.map(c=>c.url.toLowerCase()));
export function LegacyCourse({path}:{path:string}){
 const old=courses.find(c=>c.url.toLowerCase()===path.toLowerCase());
 const {data,error}=usePublicData<{items:PublicCourse[]}>('courses?stream='+encodeURIComponent(old?.stream??''));
 const normalize=(x:string)=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
 const candidates=data?.items.filter(c=>c.stream===old?.stream)??[];
 const match=candidates.find(c=>normalize(c.title)===normalize(old?.title??''));
 if(match)return <Navigate replace to={'/courses/'+encodeURIComponent(match.slug)}/>;
 return <div className="container py-5"><p role={error?'alert':'status'}>{error??(data?'This course is not currently available at this address.':'Loading course…')}</p><Link to={catalogue}>Explore AI Courses</Link></div>;
}
export function LiveCourse(){
 const {slug=''}=useParams();
 const {data,error}=usePublicData<PublicDetail>('courses/'+encodeURIComponent(slug));
 useRouteStyles([{business:businessCss,finance:financeCss,journalism:journalismCss}[data?.stream as 'business'|'finance'|'journalism']??originalCss,adjustments]);
 if(!data&&!error)return <CourseDetailSkeleton/>;
 if(error||!data)return <div className="container py-5"><p role="alert">{error}</p><Link to={catalogue}>Explore AI Courses</Link></div>;
 return <CourseDetails key={data.id} c={data}/>;
}
function CourseDetails({c}:{c:PublicDetail}){
 const [expanded,setExpanded]=useState<number|null>(0);
 const [active,setActive]=useState('overview');
 const landing=c.landing;
 const overview=landing.overview||c.description;
 const modules=c.modules??[];
 const tools=c.tools??[];
 const team=c.team??[];
 const experiences=landing.experience??[];
 const audience=landing.audience??[];
 const outcomes=landing.outcomes??[];
 const stream=c.stream??'';
 const category=streamLabels[stream]??stream;
 const fee=c.websiteFeePaise==null?'Fee to be announced':c.websiteFeePaise===0?'Free course':money(c.websiteFeePaise);
 const paid=(c.websiteFeePaise??0)>0;
 const registration='/registration/student?course='+encodeURIComponent(c.id);
 const image=c.thumbnailUrl;
 const banner=banners[stream];
 const tabs=[{id:'overview',label:'Overview'},...(modules.length?[{id:'curriculum',label:'Curriculum'},{id:'learn',label:'Your AI Learning Journey'}]:[]),...(team.length?[{id:'team',label:'Faculty'}]:[]),...(tools.length?[{id:'tools',label:'Tools'}]:[]),{id:'reviews',label:'Certificate'}];
 const enroll=<Link className="btn cdp-btn-primary btn-ripple" to={registration}>Enroll Now</Link>;
 const title=c.title.match(/^(AI for\s+)(.*)$/i);
 return <div className="course-details-page live-course-details">
  <section className="cdp-hero" id="cdp-hero" aria-labelledby="cdp-hero-heading"
   style={!image&&banner?{backgroundImage:`url("/SAFAL/img/${encodeURIComponent(banner)}")`,backgroundRepeat:'no-repeat',backgroundSize:'cover',backgroundPosition:'100%'}:undefined}>
   {(image||!banner)&&<div className="cdp-hero-bg"/>}
   <div className="container-fluid px-4 px-lg-5 position-relative"><div className="row gy-5 align-items-center">
    <div className="col-lg-7">
     {category&&<span className="cdp-category-badge reveal-up">{category}</span>}
     <h1 className="cdp-hero-title reveal-up delay-1" id="cdp-hero-heading">{title?<>{title[1]}<span className="hl">{title[2]}</span></>:<span className="hl">{c.title}</span>}</h1>
     {c.description&&<p className="cdp-hero-sub reveal-up delay-2">{c.description}</p>}
     <ul className="cdp-feature-strip reveal-up delay-3">
      <li><span className="cdp-feature-icon"><Icon name="bi-calendar3"/></span><span>{duration(c)}<br/><small>Program</small></span></li>
      <li><span className="cdp-feature-icon"><Icon name="bi-display"/></span><span>Online<br/><small>LMS Access</small></span></li>
      {modules.length>0&&<li><span className="cdp-feature-icon"><Icon name="bi-person-workspace"/></span><span>{modules.length} Modules<br/><small>Curriculum</small></span></li>}
      {tools.length>0&&<li><span className="cdp-feature-icon"><Icon name="bi-tools"/></span><span>{tools.length} Tools<br/><small>Learning Resources</small></span></li>}
     </ul>
     <div className="cdp-hero-actions reveal-up delay-4">{enroll}
      <button type="button" className="btn cdp-btn-outline-light btn-ripple" data-bs-toggle="modal" data-bs-target="#brochureModal" data-course={c.title} data-course-id={c.id}>Download Brochure <Icon name="bi-download"/></button>
     </div>
    </div>
    <div className="col-lg-5 live-course-hero-media"><div className="cdp-hero-media">{image?<img className="cdp-hero-img" src={image} alt={c.title} loading="eager"/>:<div className="live-course-banner-space" aria-hidden="true"/>}</div></div>
   </div></div>
  </section>
  <div className="container-fluid px-4 px-lg-5 cdp-body"><div className="row gx-4 gx-xl-5">
   <div className="col-lg-8">
    <nav className="cdp-tabs-wrap" id="cdpTabsWrap" aria-label="Course sections"><ul className="cdp-tabs" id="cdpTabs">
     {tabs.map(t=><li key={t.id}><a href={'#'+t.id} className={'cdp-tab'+(active===t.id?' active':'')} onClick={e=>{e.preventDefault();setActive(t.id);document.getElementById(t.id)?.scrollIntoView({behavior:'smooth',block:'start'});}}>{t.label}</a></li>)}
    </ul></nav>
    <section id="overview" className="cdp-section reveal-on-scroll is-visible"><h2 className="cdp-section-title">Overview</h2>{overview?<p className="cdp-section-text">{overview}</p>:<p>Course overview will be updated.</p>}</section>
    {!!team.length&&<section id="team" className="cdp-section live-course-team"><h2 className="cdp-section-title">Meet Your Faculty</h2><div className="live-team-grid">{team.map(p=><article className="live-team-card" key={p.id}><div className="live-team-photo">{p.photoUrl?<img src={p.photoUrl} alt={p.name} loading="lazy"/>:<Icon name="bi-person"/>}</div><div className="live-team-info"><h3>{p.name}</h3><span className="live-team-role">{p.role}</span>{p.designation&&<p>{p.designation}</p>}{(p.specialization||p.experienceYears)&&<p className="live-team-meta">{[p.specialization,p.experienceYears?p.experienceYears+'+ years experience':null].filter(Boolean).join(' · ')}</p>}</div></article>)}</div></section>}
    {!!experiences.length&&<section className="cdp-experience-section"><div className="cdp-experience-card"><h2 className="cdp-experience-title">What Will You Experience</h2><div className="cdp-experience-grid">
     {experiences.map((x,i)=><div className="cdp-experience-item" key={i}><div className="cdp-experience-icon"><Icon name={icons[i%icons.length]}/></div><div className="cdp-experience-content"><div className="cdp-experience-value">{x.value}</div><p className="live-course-experience-label">{x.title}</p>{x.text&&<p>{x.text}</p>}</div></div>)}
    </div></div></section>}
    {!!audience.length&&<section className="cdp-who-enroll"><h2 className="cdp-who-enroll-title">Who Should Enroll?</h2><div className="cdp-who-enroll-list">{audience.map((x,i)=><span className="cdp-who-enroll-pill" key={i}><Icon name="bi-circle-fill"/>{x}</span>)}</div></section>}
    {!!outcomes.length&&<section className="cdp-graduate-section"><h2 className="cdp-graduate-title">What You’ll Graduate With</h2><div className="cdp-graduate-grid">{outcomes.map((x,i)=><div className="cdp-graduate-item" key={i}><div className="cdp-graduate-icon"><Icon name={icons[i%icons.length]}/></div><div className="cdp-graduate-name">{x}</div></div>)}</div></section>}
    {!!modules.length&&<section className="cdp-journey-section" id="learn"><div className="cdp-journey-card"><h2 className="cdp-journey-title">Your AI Learning Journey</h2>
     <div className="live-course-journey">{modules.map((m,i)=><div className="cdp-journey-item" key={i}><div className={'cdp-journey-icon '+['blue','green','purple','green','cyan'][i%5]}><Icon name={icons[i%icons.length]}/></div><h3>{m.title}</h3>{m.description&&<p>{m.description}</p>}</div>)}</div>
     <div className="cdp-journey-bottom-text">{duration(c)}</div></div></section>}
    <section id="curriculum" className="cdp-section reveal-on-scroll is-visible"><div className="cdp-section-head"><h2 className="cdp-section-title mb-0">Curriculum</h2></div>
     {modules.length?<div className="accordion cdp-accordion" id="curriculumAccordion">{modules.map((m,i)=><div className="accordion-item" key={i}><h3 className="accordion-header" id={'course-module-heading-'+i}><button className={'accordion-button'+(expanded===i?'':' collapsed')} type="button" aria-expanded={expanded===i} aria-controls={'course-module-'+i} onClick={()=>setExpanded(expanded===i?null:i)}><span className="cdp-acc-icon"><Icon name="bi-journal-bookmark"/></span><span className="cdp-acc-title">{m.title}</span><span className="cdp-acc-count">{m.lessons.length} Lessons</span></button></h3><div id={'course-module-'+i} className={'accordion-collapse collapse'+(expanded===i?' show':'')} aria-labelledby={'course-module-heading-'+i}><div className="accordion-body">{m.description&&<p>{m.description}</p>}<ul className="cdp-module-list">{m.lessons.map((l,j)=><li key={j}>{l.title}</li>)}</ul></div></div></div>)}</div>:<p>Curriculum will be updated.</p>}
    </section>
   </div>
   <aside className="col-lg-4"><div className="cdp-sidebar" id="cdpSidebar">
    <div className="cdp-card cdp-price-card"><div className="cdp-price">{fee}{paid?' + GST':''}</div><p className="cdp-price-note">Program Fee</p><Link className="btn cdp-btn-primary w-100 btn-ripple" to={registration}>Enroll Now</Link><a className="btn cdp-btn-outline w-100 btn-ripple" href={advisorUrl} target="_blank" rel="noopener noreferrer"><Icon name="bi-headset"/> Talk to Advisor</a></div>
    {!!outcomes.length&&<section className="cdp-benefits-section"><div className="cdp-benefits-card"><h2 className="cdp-benefits-title">Course Benefits</h2><ul className="cdp-benefits-list-custom">{outcomes.map((x,i)=><li key={i}><span className="cdp-benefit-check"><Icon name="bi-check"/></span><span>{x}</span></li>)}</ul></div></section>}
    {!!tools.length&&<div className="cdp-card cdp-tools-card" id="tools"><h3 className="cdp-card-heading">Tools You'll Master</h3><div className="cdp-tools-grid">{tools.map(t=><div className="cdp-tool" key={t.id}><div className="cdp-tool-logo">{t.iconUrl?<img src={t.iconUrl} alt="" loading="lazy"/>:<Icon name="bi-tools"/>}</div><span>{t.name}</span></div>)}</div></div>}
    <div className="cdp-card cdp-cert-card mt-2" id="reviews"><h3 className="cdp-card-heading">Sample Certificate</h3><div className="cdp-cert-frame"><img src="/SAFAL/img/certificate.webp" alt="Sample IAIR certificate" loading="lazy"/></div></div>
    <div className="cdp-card cdp-fee-card mt-2"><h3 className="cdp-fee-title">Program Fee</h3><div className="cdp-fee-price">{fee}{paid&&<span> + GST</span>}</div>
     {paid&&<div className="cdp-secure-box"><div className="cdp-secure-heading"><Icon name="bi-shield-check"/><span>Secure Payment</span></div><div className="cdp-payment-logos"><div className="cdp-payment-logo visa">VISA</div><div className="cdp-payment-logo mastercard"><span className="mastercard-circle red"/><span className="mastercard-circle yellow"/></div><div className="cdp-payment-logo rupay">RuPay</div></div><p className="cdp-payment-powered">Powered by secure payment gateway</p></div>}
    </div>
   </div></aside>
  </div></div>
 </div>;
}
