import { useEffect } from 'react';
import { websiteConfig } from '../services/websiteApi';

/**
 * Live handlers for the two shared SAFAL popups:
 *  - Download Brochure (#brochureForm): saves the lead, then downloads the course PDF.
 *  - Enquire Now / Request Information (#enrollForm): sends a website enquiry.
 * Both forms carry data-live-enquiry so the legacy "not connected" handler skips them.
 */
const NAME_ERROR='Please enter your full name (2 to 100 characters).';
const EMAIL_ERROR='Please enter a valid email address.';
const MOBILE_ERROR='Please enter a valid 10-digit mobile number.';
const validEmail=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<=320;
const validMobile=(v:string)=>/^[6-9]\d{9}$/.test(v);

async function post<T>(path:string,body:unknown,signal:AbortSignal):Promise<T>{
  const base=websiteConfig.apiBase.replace(/\/+$/,'');
  if(!base)throw new Error('This service is not configured. Please use the contact details on this page.');
  const response=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal,credentials:'omit'});
  const result=await response.json().catch(()=>null);
  if(!response.ok){
    if(response.status===429)throw new Error('Too many requests. Please wait a minute and try again.');
    const message=result?.message;
    throw new Error(typeof message==='string'?message:Array.isArray(message)?message.join(', '):'Something went wrong. Please try again.');
  }
  return result as T;
}

function show(box:HTMLElement|null,text:string,ok=false){
  if(!box)return;
  box.textContent=text;
  box.classList.toggle('alert-success',ok);
  box.classList.toggle('alert-danger',!ok);
  box.style.display=text?'block':'none';
  box.setAttribute('role',ok?'status':'alert');
}

/** Context for "Request Information" so the team knows where the enquiry came from. */
function enquiryTopic(){
  const path=location.pathname.toLowerCase();
  if(path.includes('aiieclab'))return 'AI-IEC Lab: Request information';
  const title=document.querySelector('h1')?.textContent?.replace(/\s+/g,' ').trim();
  if(path.startsWith('/courses/')&&title)return ('Course enquiry: '+title).slice(0,300);
  return 'General enquiry';
}

export function useLeadForms(){
  useEffect(()=>{
    const controller=new AbortController();
    const cleanups:(()=>void)[]=[];
    const listen=(target:EventTarget|null,type:string,handler:EventListener)=>{if(target){target.addEventListener(type,handler);cleanups.push(()=>target.removeEventListener(type,handler));}};
    const digitsOnly=(input:HTMLInputElement|null)=>listen(input,'input',()=>{if(input)input.value=input.value.replace(/\D/g,'').slice(0,10);});

    // ---- Download Brochure ----
    const brochure=document.getElementById('brochureForm') as HTMLFormElement|null;
    if(brochure){
      const name=brochure.querySelector<HTMLInputElement>('#brochureName');
      const mobile=brochure.querySelector<HTMLInputElement>('#brochureMobile');
      const email=brochure.querySelector<HTMLInputElement>('#brochureEmail');
      const courseId=brochure.querySelector<HTMLInputElement>('#brochureCourseId');
      const box=document.getElementById('brochureMessage');
      const submit=brochure.querySelector<HTMLButtonElement>('button[type=submit]');
      const label=submit?.querySelector<HTMLElement>('span');
      brochure.noValidate=true;
      digitsOnly(mobile);
      // A fresh popup should not show the previous result.
      listen(document,'click',e=>{if((e.target as Element|null)?.closest?.('[data-bs-target="#brochureModal"]'))show(box,'');});
      listen(brochure,'submit',async e=>{
        e.preventDefault();e.stopPropagation();
        if(submit?.disabled)return;
        const data={name:name?.value.trim()??'',email:email?.value.trim()??'',mobile:mobile?.value.trim()??''};
        const checks:[boolean,string,HTMLElement|null][]=[[data.name.length<2||data.name.length>100,NAME_ERROR,name],[!validMobile(data.mobile),MOBILE_ERROR,mobile],[!validEmail(data.email),EMAIL_ERROR,email]];
        for(const [bad,text,field] of checks){if(bad){show(box,text);field?.focus();return;}}
        const id=courseId?.value??'';
        if(!id){show(box,'Please open the brochure from a course page.');return;}
        const original=label?.textContent??'';
        if(submit)submit.disabled=true;
        if(label)label.textContent='Please wait…';
        show(box,'');
        try{
          const result=await post<{submitted:boolean;url:string|null;fileName:string|null;emailSent?:boolean}>(`/v1/website/courses/${encodeURIComponent(id)}/brochure`,data,controller.signal);
          const mailed=result.emailSent?` We have also emailed the brochure link to ${data.email} (valid for 30 days).`:'';
          if(result.url){
            const a=document.createElement('a');
            a.href=result.url;a.rel='noopener';
            if(result.fileName)a.download=result.fileName;
            document.body.appendChild(a);a.click();a.remove();
            show(box,'Thank you! Your brochure download has started.'+mailed,true);
            // Some phones block automatic downloads: give a visible link as well.
            const again=document.createElement('a');
            again.href=result.url;again.rel='noopener';again.className='brochure-download-link';again.style.cssText='display:inline-block;margin-top:6px;font-weight:600;text-decoration:underline;color:inherit';
            if(result.fileName)again.download=result.fileName;
            again.textContent='Download did not start? Tap here.';
            box?.append(document.createElement('br'),again);
          }else{
            show(box,result.emailSent
              ?`Thank you! We have emailed you at ${data.email}. Our team will share the brochure with you shortly.`
              :'Thank you! Our team will share the brochure with you on your email shortly.',true);
          }
          brochure.reset();
        }catch(error){if(!controller.signal.aborted)show(box,error instanceof Error?error.message:'Something went wrong. Please try again.');}
        finally{if(submit)submit.disabled=false;if(label)label.textContent=original;}
      });
    }

    // ---- Enquire Now / Request Information ----
    const enquiry=document.getElementById('enrollForm') as HTMLFormElement|null;
    if(enquiry){
      const name=enquiry.querySelector<HTMLInputElement>('input[name=Name]');
      const email=enquiry.querySelector<HTMLInputElement>('input[name=Email]');
      const phone=enquiry.querySelector<HTMLInputElement>('input[name=Phone]');
      const message=enquiry.querySelector<HTMLTextAreaElement>('textarea[name=Message]');
      const box=document.getElementById('enrollMessage');
      const submit=enquiry.querySelector<HTMLButtonElement>('button[type=submit]');
      enquiry.noValidate=true;
      digitsOnly(phone);
      listen(document,'click',e=>{if((e.target as Element|null)?.closest?.('.enquire-popup-btn'))show(box,'');});
      listen(enquiry,'submit',async e=>{
        e.preventDefault();e.stopPropagation();
        if(submit?.disabled)return;
        const topic=enquiryTopic();
        const data={source:'SAFAL',name:name?.value.trim()??'',email:email?.value.trim()??'',mobile:phone?.value.trim()??'',queryType:topic,message:(message?.value.trim()||`${topic} (no message entered).`).slice(0,4000)};
        const checks:[boolean,string,HTMLElement|null][]=[[data.name.length<2||data.name.length>100,NAME_ERROR,name],[!validEmail(data.email),EMAIL_ERROR,email],[!validMobile(data.mobile),MOBILE_ERROR,phone]];
        for(const [bad,text,field] of checks){if(bad){show(box,text);field?.focus();return;}}
        const original=submit?.textContent??'Submit';
        if(submit){submit.disabled=true;submit.textContent='Sending…';}
        show(box,'');
        try{
          const result=await post<{submitted?:boolean}>('/v1/website/enquiries',data,controller.signal);
          if(result?.submitted!==true)throw new Error('The server did not confirm your enquiry. Please try again.');
          show(box,'Thank you! Our team will contact you soon.',true);
          enquiry.reset();
        }catch(error){if(!controller.signal.aborted)show(box,error instanceof Error?error.message:'Something went wrong. Please try again.');}
        finally{if(submit){submit.disabled=false;submit.textContent=original;}}
      });
    }
    return()=>{controller.abort();cleanups.forEach(fn=>fn());};
  },[]);
}
