import { useEffect,useState } from 'react';
export interface PublicCourse {
 id:string;title:string;slug:string;description:string|null;durationUnits:number|null;durationUnit:string|null;thumbnailUrl:string|null;stream:string|null;websiteFeePaise?:number|null;
}
export interface PublicDetail extends PublicCourse {
 landing:{overview:string|null;audience:string[];outcomes:string[];experience:{title:string;value:string;text:string|null}[]};
 modules:{title:string;description:string|null;lessons:{title:string}[]}[];
 tools:{id:string;name:string;iconUrl:string|null}[];
 /** Course lead and the teachers of open batches (public fields only). */
 team?:{id:string;name:string;role:string;designation:string|null;specialization:string|null;experienceYears:number|null;photoUrl:string|null}[];
}
const base=(import.meta.env.VITE_WEBSITE_API_BASE||'').replace(/\/+$/,'');
export async function publicGet<T>(path:string,signal:AbortSignal):Promise<T>{
 if(!base)throw new Error('Configure VITE_WEBSITE_API_BASE to enable the live catalogue.');
 const response=await fetch(`${base}/v1/website/${path}`,{signal,credentials:'omit',cache:'no-store'});
 if(!response.ok){
  if(path.includes('/quote')&&response.status===400){
   const payload=await response.json().catch(()=>null);
   throw new Error(typeof payload?.message==='string'?payload.message:'Unable to calculate course fee.');
  }
  throw new Error(response.status===404?'Course not found.':'Catalogue temporarily unavailable.');
 }
 return response.json() as Promise<T>;
}
export function usePublicData<T>(path:string){
 const [state,setState]=useState<{path:string;data?:T;error?:string}>({path});
 useEffect(()=>{const controller=new AbortController();setState({path});publicGet<T>(path,controller.signal).then(data=>{if(!controller.signal.aborted)setState({path,data});}).catch(error=>{if(!controller.signal.aborted)setState({path,error:error instanceof Error?error.message:'Unable to load catalogue.'});});return()=>controller.abort();},[path]);
 return state.path===path?state:{path};
}
export const duration=(c:PublicCourse)=>c.durationUnits&&c.durationUnit?`${c.durationUnits} ${c.durationUnit.toLowerCase()}${c.durationUnits===1?'':'s'}`:'Duration to be confirmed';
