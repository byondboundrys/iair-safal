import { useEffect } from 'react';
import { websiteConfig } from '../services/websiteApi';

export function useContactEnquiry(){
  useEffect(()=>{
    const form=document.querySelector<HTMLFormElement>('#contactForm[data-live-enquiry]');
    if(!form)return;
    const controller=new AbortController();
    const submit=form.querySelector<HTMLButtonElement>('button[type=submit]');
    const name=form.querySelector<HTMLInputElement>('input[name=Name]');
    const email=form.querySelector<HTMLInputElement>('input[name=Email]');
    const phone=form.querySelector<HTMLInputElement>('input[name=Phone]');
    const message=form.querySelector<HTMLTextAreaElement>('textarea[name=Message]');
    const queryBox=form.querySelector<HTMLElement>('#querySelectBox');
    const options=form.querySelector<HTMLElement>('#queryOptions');
    const label=form.querySelector<HTMLElement>('#querySelectedText');
    const status=document.getElementById('contactMessage');
    const hidden=form.querySelector<HTMLInputElement>('#contactQueryType');
    const cleanups:(()=>void)[]=[];
    function listen(target:EventTarget|null,type:string,handler:EventListener){if(target){target.addEventListener(type,handler);cleanups.push(()=>target.removeEventListener(type,handler));}}
    const selected=()=>Array.from(options?.querySelectorAll<HTMLInputElement>('input:checked')??[]).map(e=>e.value).join(', ');
    function show(text:string,ok=false){if(status){status.textContent=text;status.classList.toggle('alert-success',ok);status.classList.toggle('alert-danger',!ok);status.style.display='block';status.setAttribute('role',ok?'status':'alert');}}
    function open(value:boolean){if(options)options.style.display=value?'block':'none';queryBox?.setAttribute('aria-expanded',String(value));}
    function update(){if(label)label.textContent=selected()||'Select your query';if(hidden)hidden.value=selected();}
    if(queryBox){queryBox.tabIndex=0;queryBox.setAttribute('role','button');queryBox.setAttribute('aria-expanded','false');}
    open(false);
    listen(queryBox,'click',()=>open(options?.style.display!=='block'));
    listen(queryBox,'keydown',e=>{if(['Enter',' '].includes((e as KeyboardEvent).key)){e.preventDefault();open(options?.style.display!=='block');}});
    listen(options,'change',update);
    listen(document,'click',e=>{if(!(e.target instanceof Element)||!e.target.closest('#queryMultiSelect'))open(false);});
    listen(phone,'input',()=>{if(phone)phone.value=phone.value.replace(/\D/g,'').slice(0,10);});
    form.noValidate=true;
    listen(form,'submit',async e=>{
      e.preventDefault();if(submit?.disabled)return;
      const data={source:'SAFAL',name:name?.value.trim()??'',email:email?.value.trim()??'',mobile:phone?.value.trim()??'',queryType:options?selected():'Any Other Concern/Query',message:message?.value.trim()??''};
      const checks:[boolean,string,HTMLElement|null][]=[
        [data.name.length<2||data.name.length>100,'Please enter your full name (2 to 100 characters).',name],
        [!/^\S+@\S+\.\S+$/.test(data.email)||data.email.length>320,'Please enter a valid email address.',email],
        [!/^[6-9]\d{9}$/.test(data.mobile),'Please enter a valid 10-digit mobile number.',phone],
        [!data.queryType,'Please select a query type.',queryBox],
        [!data.message||data.message.length>4000,'Please enter a message of up to 4000 characters.',message],
      ];
      for(const [bad,text,field] of checks){if(bad){show(text);field?.focus();return;}}
      const base=websiteConfig.apiBase.replace(/\/+$/,'');
      if(!base){show('Website enquiry service is not configured. Please use the listed contact details.');return;}
      const original=submit?.textContent??'Submit Query';
      if(submit){submit.disabled=true;submit.textContent='Sending...';}
      try{
        const response=await fetch(base+'/v1/website/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal,credentials:'omit'});
        const result=await response.json().catch(()=>null);
        if(!response.ok||result?.submitted!==true)throw new Error(typeof result?.message==='string'?result.message:Array.isArray(result?.message)?result.message.join(', '):'Unable to submit your query. Please try again.');
        show('Your query has been sent successfully.',true);form.reset();update();open(false);
      }catch(error){if(!controller.signal.aborted)show(error instanceof Error?error.message:'Unable to submit your query. Please try again.');}
      finally{if(submit){submit.disabled=false;submit.textContent=original;}}
    });
    return()=>{controller.abort();cleanups.forEach(fn=>fn());};
  },[]);
}
