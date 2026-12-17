import { post, authenticatedPost } from './otpApi';
export type PaymentIntent={orderId:string;courseId:string;token:string;totalPaise:number};
export type RegistrationResult={courseName?:string;batchName?:string;emailSent?:boolean;message?:string;enrollmentStatus:'ENROLLED'|'PAYMENT_REQUIRED';payment?:PaymentIntent};
type Status={emailSent?:boolean;courseName?:string;batchName?:string;status:string;message?:string;providerStatus?:string;paymentSessionId?:string;mode?:'sandbox'|'production';totalPaise?:number};
const storageKey='safal.checkout.v1';
export function saveIntent(intent:PaymentIntent){try{sessionStorage.setItem(storageKey,JSON.stringify(intent));}catch{/* in-memory flow still works */}}
export function readIntent():PaymentIntent|null{try{const value=JSON.parse(sessionStorage.getItem(storageKey)||'null');return value&&typeof value.orderId==='string'&&typeof value.token==='string'?value:null;}catch{return null;}}
export function clearIntent(){try{sessionStorage.removeItem(storageKey);}catch{/* storage disabled */}}
export function resumePayment(accessToken:string,courseId:string,coupon?:string){return authenticatedPost<RegistrationResult>(`/website/payments/resume/${encodeURIComponent(courseId)}`,coupon?{coupon}:{},accessToken);}
export function paymentStatus(intent:PaymentIntent){return post<Status>(`/website/payments/${encodeURIComponent(intent.orderId)}/status`,{token:intent.token});}
type CashfreeFactory=(options:{mode:'sandbox'|'production'})=>{checkout(options:{paymentSessionId:string;redirectTarget:'_modal'}):Promise<unknown>};
let loading:Promise<CashfreeFactory>|undefined;
function sdk():Promise<CashfreeFactory>{
  const host=window as Window & {Cashfree?:CashfreeFactory};
  if(host.Cashfree)return Promise.resolve(host.Cashfree);
  if(!loading)loading=new Promise<CashfreeFactory>((resolve,reject)=>{
    const script=document.createElement('script');script.src='https://sdk.cashfree.com/js/v3/cashfree.js';script.async=true;
    const timer=window.setTimeout(()=>{script.remove();reject(new Error('Cashfree checkout SDK timed out.'));},15000);
    script.onload=()=>{window.clearTimeout(timer);if(host.Cashfree)resolve(host.Cashfree);else{script.remove();reject(new Error('Cashfree SDK unavailable.'));}};
    script.onerror=()=>{window.clearTimeout(timer);script.remove();reject(new Error('Unable to load Cashfree checkout.'));};
    document.head.appendChild(script);
  }).catch(e=>{loading=undefined;throw e;});
  return loading;
}
export async function openPayment(intent:PaymentIntent){
  const result=await post<Status>(`/website/payments/${encodeURIComponent(intent.orderId)}/checkout`,{token:intent.token});
  if(result.status!=='ACTIVE'||!result.paymentSessionId||!result.mode)return result;
  const factory=await sdk();
  try{await factory({mode:result.mode}).checkout({paymentSessionId:result.paymentSessionId,redirectTarget:'_modal'});}catch{/* provider result is not payment proof */}
  return paymentStatus(intent);
}
