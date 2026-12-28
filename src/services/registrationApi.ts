import type { RegistrationResult } from './paymentApi';
import { post, type OtpChannel } from './otpApi';
export function requestRegistrationCode(channel:OtpChannel,destination:string){
  return post<{message:string}>('/website/registration/request-otp',{channel,destination});
}
export function verifyRegistrationCode(channel:OtpChannel,destination:string,code:string){
  return post<{verified:boolean}>('/website/registration/verify-otp',{channel,destination,code});
}
export function completeRegistration(details:{fullName:string;email:string;mobile:string;emailCode:string;mobileCode:string;captchaId:string;captchaAnswer:string;courseId:string;coupon?:string;expectedTotalPaise?:number}){
  return post<RegistrationResult>('/website/registration/complete',Object.fromEntries(Object.entries(details).filter(([,v])=>v!==undefined)) as Record<string,string|number>);
}

export function requestCaptcha(){
  return post<{id:string;image:string}>('/website/registration/captcha',{});
}
