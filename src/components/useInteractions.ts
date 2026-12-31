import { useNavigate } from "react-router-dom";
import { canonicalPath } from "../pages/routePaths";
import { useEffect } from 'react';
import { courses } from '../data/courses';
import { unavailable, websiteConfig } from '../services/websiteApi';
export function useInteractions(){const navigate=useNavigate();useEffect(()=>{
 const listeners: Array<()=>void>=[];const listen=(el:EventTarget,type:string,fn:EventListener)=>{el.addEventListener(type,fn);listeners.push(()=>el.removeEventListener(type,fn));};
 const byId=(id:string)=>document.getElementById(id);
 const previewRoute=/^\/(registration|student|login)(\/|$)/i.test(location.pathname); if(previewRoute && !["/student/login","/registration/student"].includes(canonicalPath(location.pathname)??"")){const el=byId('migration-notice');if(el){el.textContent='Frontend preview only: registration, login, OTP, coupons and payments are not connected. Do not enter real personal or payment details.';el.hidden=false;}}
 if(['/student/login','/registration/student'].includes(canonicalPath(location.pathname)??'')){const el=byId('migration-notice');if(el)el.hidden=true;}
 const showNotice=(message=unavailable)=>{const el=byId('migration-notice');if(el){el.textContent=message;el.hidden=false;el.focus();}};
 const closeDialog=()=>{const b=byId('brochureModal');if(b){b.classList.remove('show');b.style.display='none';b.setAttribute('aria-hidden','true');}byId('enrollModal')?.classList.remove('active');document.body.classList.remove('migration-modal-open');};
 const openBrochure=(t:HTMLElement)=>{const b=byId('brochureModal');if(!b)return;b.classList.add('show');b.style.display='block';b.setAttribute('aria-hidden','false');document.body.classList.add('migration-modal-open');const c=byId('brochureCourse') as HTMLInputElement|null;if(c)c.value=t.dataset.course??document.querySelector('h1')?.textContent?.trim()??'';const cid=byId('brochureCourseId') as HTMLInputElement|null;if(cid)cid.value=t.dataset.courseId??'';b.querySelector<HTMLInputElement>('input:not([type=hidden])')?.focus();};
 const course=courses.find(c=>canonicalPath(c.url)===canonicalPath(window.location.pathname));
 const registrationUrl='/Registration/Student'+(course?'?course='+encodeURIComponent(course.stream):'');
 document.querySelectorAll<HTMLAnchorElement>('a').forEach(a=>{const href=a.getAttribute('href');if(href==='https://iair.org.in/'||href==='https://iair.org.in')a.href=websiteConfig.iairUrl;if(href?.toLowerCase()==='/registration/student')a.href=registrationUrl;});
 // Correct duplicated curriculum accordion IDs in legacy source so every module can open.
 document.querySelectorAll('.accordion').forEach((accordion,ai)=>{accordion.querySelectorAll<HTMLElement>('.accordion-item').forEach((item,i)=>{const button=item.querySelector<HTMLElement>('[data-bs-toggle="collapse"]');const panel=item.querySelector<HTMLElement>('.accordion-collapse');if(button&&panel){panel.id=`migration-accordion-${ai}-${i}`;button.dataset.bsTarget='#'+panel.id;button.setAttribute('aria-controls',panel.id);}});});
 document.querySelector('#business-content')?.classList.add('active-content');
 document.querySelectorAll('.reveal-on-scroll').forEach(x=>x.classList.add('is-visible'));
 const select=byId('ddlCourse') as HTMLSelectElement|null;
 if(select&&!select.closest("[data-live-otp]")){select.replaceChildren(new Option('Select course',''),...courses.map(c=>new Option(c.title,c.stream)));const initial=new URLSearchParams(location.search).get('course');if(initial&&courses.some(c=>c.stream===initial))select.value=initial;const update=()=>{const selected=courses.find(c=>c.stream===select.value);const fee=selected?.price??0;const format=(n:number)=>n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});const amount=byId('txtCourseAmt') as HTMLInputElement|null;if(amount)amount.value=format(fee*1.18);for(const [id,value] of [['fees',fee],['gst',fee*.18],['payable',fee*1.18]] as const){const x=byId(id);if(x)x.textContent=format(value);} };listen(select,'change',update);update();}
 // No fake OTP, CAPTCHA, payment, login or successful submission.
 const captcha=byId('captchaCode');if(captcha&&!captcha.closest('[data-live-otp]'))captcha.textContent='Not connected';
 listen(document,'submit',e=>{if((e.target as Element)?.closest('[data-live-otp], [data-live-enquiry]'))return;e.preventDefault();showNotice();});
 listen(document,'keydown',e=>{if((e as KeyboardEvent).key==='Escape')closeDialog();});
 listen(document,'click',e=>{const t=(e.target as Element).closest<HTMLElement>('button,a,[data-bs-dismiss],.enroll-modal-overlay,.discipline-tab');if(!t || t.closest('[data-live-otp], [data-live-enquiry]'))return;const text=t.textContent?.trim().toLowerCase()??'';
  // The migrated SAFAL site loads Bootstrap CSS but not Bootstrap JS:
  // implement its mobile navigation toggle explicitly.
  if(t.classList.contains('navbar-toggler')){
    e.preventDefault();
    const menu=byId('mainNav');
    const isOpen=menu?.classList.toggle('show') ?? false;
    t.setAttribute('aria-expanded',String(isOpen));
    return;
  }
  if(t.closest('#mainNav') && t.matches('.nav-link:not(.dropdown-toggle), .dropdown-item')){
    const menu=byId('mainNav');
    menu?.classList.remove('show');
    document.querySelector('.navbar-toggler')?.setAttribute('aria-expanded','false');
  }
  if(t.id==='iairBackToTop'){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});return;}
  if(t.id==='aboutIAIRDropdown'){e.preventDefault();const menu=byId('aboutIAIRMenu');const open=menu?.classList.toggle('dropdown-open');t.setAttribute('aria-expanded',String(!!open));return;}
  if(t.classList.contains('discipline-tab')){e.preventDefault();document.querySelectorAll('.discipline-tab').forEach(x=>x.classList.toggle('active',x===t));document.querySelectorAll('.discipline-content').forEach(x=>x.classList.toggle('active-content',x.id===t.dataset.target));byId(t.dataset.target??'')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  if(t.classList.contains('ec-accordion-toggle')){const panel=byId(t.dataset.target??'');if(panel)panel.hidden=!panel.hidden;return;}
  if(t.dataset.bsDismiss==='modal'||t.id==='closeEnrollModal'||t.classList.contains('enroll-modal-overlay')){e.preventDefault();closeDialog();return;}
  if((t.dataset.bsToggle==='modal'&&t.dataset.bsTarget==='#brochureModal')||(t.tagName==='BUTTON'&&!t.closest('form')&&text.includes('download brochure'))){e.preventDefault();openBrochure(t);return;}
  if(t.classList.contains('enquire-popup-btn')){e.preventDefault();byId('enrollModal')?.classList.add('active');document.body.classList.add('migration-modal-open');return;}
  if(t.dataset.bsToggle==='collapse'){e.preventDefault();const id=t.dataset.bsTarget?.replace(/^#/,'')??t.getAttribute('aria-controls')??'';const panel=byId(id);if(panel){const open=panel.classList.toggle('show');t.classList.toggle('collapsed',!open);t.setAttribute('aria-expanded',String(open));}return;}
  if(t.dataset.bsToggle==='dropdown'){e.preventDefault();const menu=t.parentElement?.querySelector('.dropdown-menu');const open=menu?.classList.toggle('show');t.setAttribute('aria-expanded',String(!!open));return;}
  if(t.dataset.perPage){t.closest('.dropdown-menu')?.classList.remove('show');return;}
  if(t.tagName==='BUTTON'&&text==='enroll now'){e.preventDefault();navigate(registrationUrl);return;}
  if(t.tagName==='BUTTON'&&text==='talk to advisor'){e.preventDefault();const a=Array.from(document.querySelectorAll<HTMLAnchorElement>('a')).find(x=>x.href.startsWith('https://calendar.google.com/appointments/'));if(a)window.open(a.href,'_blank','noopener,noreferrer');else showNotice();return;}
  if(['btnOtp','sendOtpBtn','btnApplyCoupon','btnRegister','btnRefreshCaptcha','verifyOtpBtn','resendOtpBtn'].includes(t.id)||t.tagName==='BUTTON'&&t.closest('form')&&/register|save|submit|verify|send otp|apply|login|pay/i.test(text)){e.preventDefault();showNotice();return;}
  if(t instanceof HTMLAnchorElement&&t.getAttribute('href')==='#')e.preventDefault();
 });
 return()=>{listeners.forEach(fn=>fn());document.body.classList.remove("migration-modal-open");};
},[navigate]);}
