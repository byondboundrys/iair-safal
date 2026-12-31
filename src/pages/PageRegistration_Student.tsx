import { lmsLoginUrl } from '../services/websiteApi';
import welcomeCss from '../styles/RegistrationWelcome.css?inline';
import routeCss0 from "../styles/registration.css?inline";
import routeCss1 from "../styles/PageRegistration_Student.css?inline";
import studentLayoutCss from "../styles/StudentRegistrationLayout.css?inline";
import { useRouteStyles } from "../components/useRouteStyles";
import { h } from "../components/element";



import { useEffect, useRef, useState, type FormEvent } from 'react';
import { openPayment, paymentStatus, saveIntent, readIntent, clearIntent, type PaymentIntent } from '../services/paymentApi';
import { completeRegistration, requestRegistrationCode, verifyRegistrationCode, requestCaptcha } from '../services/registrationApi';
import { publicGet, usePublicData, type PublicCourse } from '../services/publicCatalogue';
import type { OtpChannel } from '../services/otpApi';
type Challenge={target:string;code:string;retryAt:number;notice:string;failed?:boolean;verified?:boolean;verifying?:boolean};
type Quote={basePaise:number;discountPaise:number;netPaise:number;gstPaise:number;totalPaise:number};
const money=(v:number|undefined)=>v===undefined?'—':(v/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const empty=():Challenge=>({target:'',code:'',retryAt:0,notice:''});
type Field='name'|'mobile'|'mobileOtp'|'email'|'emailOtp'|'course'|'captcha';
const FIELD_ORDER:Field[]=['name','mobile','mobileOtp','email','emailOtp','course','captcha'];
const FIELD_INPUT:Record<Field,string>={name:'txtName',mobile:'txtMobile',mobileOtp:'txtOTP',email:'txtEmail',emailOtp:'txtEmailOTP',course:'ddlCourse',captcha:'txtCaptcha'};
const NAME_PATTERN=/^[\p{L}][\p{L}\s.'-]*$/u;
function nameError(value:string){
  const v=value.trim().replace(/\s+/g,' ');
  if(!v)return 'Enter your full name.';
  if(v.length<2||v.length>100)return 'Name must be 2 to 100 characters.';
  if(!NAME_PATTERN.test(v))return 'Use letters, spaces, dots, apostrophes or hyphens only.';
  return '';
}
function mobileError(value:string){
  if(!value)return 'Enter your mobile number.';
  if(value.length!==10)return `Mobile number must be 10 digits (${value.length} entered).`;
  if(!/^[6-9]/.test(value))return 'Indian mobile numbers start with 6, 7, 8 or 9.';
  return '';
}
function emailError(value:string){
  const v=value.trim();
  if(!v)return 'Enter your email address.';
  if(v.length>320||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return 'Enter a valid email address, e.g. name@example.com.';
  return '';
}
function otpError(c:Challenge,where:string){
  if(c.verified||c.verifying)return '';
  if(!c.target)return `Tap Send OTP to verify your ${where}.`;
  if(c.failed&&c.notice)return '';// the OTP notice already explains the problem
  if(c.code.length<6)return `Enter the 6-digit OTP sent to your ${where}.`;
  return `Your ${where} OTP is not verified yet.`;
}
export default function PageRegistration_Student(){
  useRouteStyles([routeCss0, routeCss1, studentLayoutCss,welcomeCss]);
  const [name,setName]=useState('');
  const [mobile,setMobile]=useState('');
  const [email,setEmail]=useState('');
  const [challenges,setChallenges]=useState<Record<OtpChannel,Challenge>>({mobile:empty(),email:empty()});
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[done,setDone]=useState(false),[now,setNow]=useState(Date.now());
  const [enrollmentStatus,setEnrollmentStatus]=useState<'ENROLLED'|'PAYMENT_REQUIRED'|null>(null);
  const [payment,setPayment]=useState<PaymentIntent|null>(()=>readIntent());
  const [paymentNotice,setPaymentNotice]=useState('');
  const [registering,setRegistering]=useState(false);
  const [confirmation,setConfirmation]=useState<{courseName?:string;batchName?:string;emailSent?:boolean}|null>(null);
  const locked=useRef(false);
  const [touched,setTouched]=useState<Partial<Record<Field,boolean>>>({});
  const touch=(field:Field)=>setTouched(old=>old[field]?old:{...old,[field]:true});
  useEffect(()=>{if(payment){setCourseId(payment.courseId||'');setDone(true);setEnrollmentStatus('PAYMENT_REQUIRED');}},[]);
  async function pay(intent:PaymentIntent,checkOnly=false){
    try{
      const result=await (checkOnly?paymentStatus(intent):openPayment(intent));
      if(result.status==='FULFILLED'){setConfirmation(old=>({...old,courseName:result.courseName||old?.courseName,batchName:result.batchName||old?.batchName,emailSent:result.emailSent??old?.emailSent}));clearIntent();setPayment(null);setEnrollmentStatus('ENROLLED');setPaymentNotice('Payment verified and course enrolled.');}
      else setPaymentNotice(result.message??'Payment not yet confirmed. You can retry or check payment status.');
    }catch(e){setError(e instanceof Error?e.message:'Payment could not be verified.');}
  }
  async function retry(checkOnly=false){
    if(!payment||locked.current)return;
    locked.current=true;setBusy(true);setError('');
    try{await pay(payment,checkOnly);}finally{locked.current=false;setBusy(false);}
  }
  const [captcha,setCaptcha]=useState<{id:string;image:string}|null>(null),[captchaAnswer,setCaptchaAnswer]=useState(''),[captchaBusy,setCaptchaBusy]=useState(false),[captchaError,setCaptchaError]=useState('');
  const captchaGeneration=useRef(0);
  const [courseId,setCourseId]=useState(''),[coupon,setCoupon]=useState(''),[appliedCoupon,setAppliedCoupon]=useState(''),[couponError,setCouponError]=useState(''),[quote,setQuote]=useState<Quote|null>(null),[quoteBusy,setQuoteBusy]=useState(false);
  const quoteRequest=useRef<AbortController|null>(null);
  const catalogue=usePublicData<{items:PublicCourse[]}>('courses');
  const selected=catalogue.data?.items.find(c=>c.id===courseId);
  async function refreshCaptcha(){
    const generation=++captchaGeneration.current;
    setCaptcha(null);setCaptchaAnswer('');setCaptchaError('');setCaptchaBusy(true);
    try{const data=await requestCaptcha();if(generation===captchaGeneration.current)setCaptcha(data);}
    catch(e){if(generation===captchaGeneration.current)setCaptchaError(e instanceof Error?e.message:'Unable to load CAPTCHA.');}
    finally{if(generation===captchaGeneration.current)setCaptchaBusy(false);}
  }
  useEffect(()=>{void refreshCaptcha();return()=>{captchaGeneration.current++;quoteRequest.current?.abort();};},[]);
  useEffect(()=>{
    if(!catalogue.data||courseId)return;
    const initial=new URLSearchParams(location.search).get('course');
    const items=catalogue.data.items;
    const match=items.find(c=>c.id===initial||c.slug===initial)??(items.filter(c=>c.stream===initial).length===1?items.find(c=>c.stream===initial):undefined);
    if(match){setCourseId(match.id);void loadQuote(match.id,'');}
  },[catalogue.data]);
  async function loadQuote(id:string,code:string){
    quoteRequest.current?.abort();setQuote(null);setAppliedCoupon('');setCouponError('');
    if(!id){setQuoteBusy(false);return;}
    const controller=new AbortController();quoteRequest.current=controller;setQuoteBusy(true);
    try{
      const result=await publicGet<Quote>(`courses/${encodeURIComponent(id)}/quote${code?'?coupon='+encodeURIComponent(code):''}`,controller.signal);
      if(!controller.signal.aborted){setQuote(result);setAppliedCoupon(code);}
    }catch(e){
      if(!controller.signal.aborted){
        setCouponError(e instanceof Error?e.message:'Unable to load fee.');
        if(code){
          try{const base=await publicGet<Quote>(`courses/${encodeURIComponent(id)}/quote`,controller.signal);if(!controller.signal.aborted)setQuote(base);}catch{/* keep fee unavailable */}
        }
      }
    }finally{if(!controller.signal.aborted)setQuoteBusy(false);}
  }
  function chooseCourse(id:string){setCourseId(id);setCoupon('');void loadQuote(id,'');}
  function changeCoupon(value:string){setCoupon(value);if(appliedCoupon||quoteBusy)void loadQuote(courseId,'');else setCouponError('');}
  function otpNotice(channel:OtpChannel){const c=challenges[channel];return c.notice?h('p',{role:c.failed?'alert':'status',style:{fontSize:'12px',fontWeight:400,lineHeight:1.4,margin:'4px 0 0',color:c.failed?'#b91c1c':'#475569'}},c.notice):null;}

  useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
  function change(channel:OtpChannel,value:string){
    if(channel==='mobile')setMobile(value.replace(/\D/g,'').slice(0,10));else setEmail(value);
    setChallenges(old=>({...old,[channel]:empty()}));setError('');
  }
  function target(channel:OtpChannel){
    if(channel==='mobile'){
      if(!/^[6-9]\d{9}$/.test(mobile))throw new Error('Enter a valid 10-digit mobile number.');
      return '+91'+mobile;
    }
    const value=email.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))throw new Error('Enter a valid email address.');
    return value;
  }
  async function send(channel:OtpChannel){
    if(locked.current || challenges[channel].retryAt>Date.now())return;
    touch(channel);
    if(channel==='mobile'?mobileError(mobile):emailError(email)){document.getElementById(FIELD_INPUT[channel])?.focus();return;}
    locked.current=true;setBusy(true);setError('');
    try{
      const destination=target(channel);
      await requestRegistrationCode(channel,destination);
      setChallenges(old=>({...old,[channel]:{target:destination,code:'',retryAt:Date.now()+60000,notice:channel==='mobile'?'If eligible, a WhatsApp code will be sent.':'If eligible, an email code will be sent.'}}));
      setNow(Date.now());
    }catch(e){setChallenges(old=>({...old,[channel]:{...old[channel],notice:e instanceof Error?e.message:'Could not request code.',failed:true}}));}
    finally{locked.current=false;setBusy(false);}
  }
  // Verify each OTP once it is six digits. Only the latest code/target can
  // update the state; editing the value invalidates the previous success.
  useEffect(()=>{
    const timers:ReturnType<typeof setTimeout>[]=[];
    (['mobile','email'] as const).forEach(channel=>{
      const challenge=challenges[channel];
      if(challenge.verified || challenge.verifying || !/^\d{6}$/.test(challenge.code) || !challenge.target)return;
      const code=challenge.code, destination=challenge.target;
      timers.push(setTimeout(()=>{
        setChallenges(old=>{
          const current=old[channel];
          if(current.code!==code || current.target!==destination || current.verified || current.verifying)return old;
          return {...old,[channel]:{...current,verifying:true,notice:'Verifying OTP…',failed:false}};
        });
        void verifyRegistrationCode(channel,destination,code)
          .then(result=>setChallenges(old=>{
            const current=old[channel];
            if(current.code!==code || current.target!==destination)return old;
            return {...old,[channel]:{...current,verified:result.verified,verifying:false,notice:result.verified?'OTP verified successfully.':'OTP could not be verified.',failed:!result.verified}};
          }))
          .catch(error=>setChallenges(old=>{
            const current=old[channel];
            if(current.code!==code || current.target!==destination)return old;
            return {...old,[channel]:{...current,verifying:false,failed:true,notice:error instanceof Error?error.message:'Verification failed. Please retry.'}};
          }));
      },350));
    });
    return ()=>timers.forEach(clearTimeout);
  },[challenges.mobile.code,challenges.mobile.target,challenges.mobile.verified,challenges.email.code,challenges.email.target,challenges.email.verified]);
  function editOtp(channel:OtpChannel,value:string){
    const code=value.replace(/\D/g,'').slice(0,6);
    setChallenges(old=>({...old,[channel]:{...old[channel],code,verified:false,verifying:false,notice:'',failed:false}}));
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();event.stopPropagation();
    await submitAccount();
  }
  async function submitAccount(){
    if(locked.current||done)return;
    const invalid=FIELD_ORDER.filter(f=>errors[f]);
    if(invalid.length){
      setTouched(Object.fromEntries(FIELD_ORDER.map(f=>[f,true])));
      setError(invalid.length===1?'Please correct the highlighted field.':`Please correct the ${invalid.length} highlighted fields.`);
      const el=document.getElementById(FIELD_INPUT[invalid[0]]) as HTMLInputElement|null;
      if(el&&!el.disabled)el.focus();else el?.closest('.form-group')?.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    locked.current=true;setBusy(true);setError('');
    let submitted=false;
    try{
      const e=target('email'),m=target('mobile');
      if(nameError(name))throw new Error(nameError(name));
      if(challenges.email.target!==e || challenges.mobile.target!==m || !challenges.email.verified || !challenges.mobile.verified)throw new Error('Verify both email and mobile OTPs before continuing.');
      if(!captcha||!/^\d{5}$/.test(captchaAnswer))throw new Error('Enter the five-digit CAPTCHA.');
      if(!courseId||!selected||!quote||quoteBusy)throw new Error('Select a course and wait for the fee to load.');
      submitted=true;setRegistering(true);
      const result=await completeRegistration({courseId,fullName:name.trim().replace(/\s+/g,' '),email:e,mobile:m,emailCode:challenges.email.code,mobileCode:challenges.mobile.code,captchaId:captcha.id,captchaAnswer,coupon:appliedCoupon,expectedTotalPaise:quote.totalPaise});
      setRegistering(false);setConfirmation(result.enrollmentStatus==='ENROLLED'?{courseName:result.courseName,batchName:result.batchName,emailSent:result.emailSent}:null);
      setEnrollmentStatus(result.enrollmentStatus);
      setCaptcha(null);setCaptchaAnswer('');
      setChallenges({mobile:empty(),email:empty()});setDone(true);
      if(result.payment){saveIntent(result.payment);setPayment(result.payment);await pay(result.payment);}
    }catch(e){setError(e instanceof Error?e.message:'Registration failed.');if(submitted)void refreshCaptcha();}
    finally{setRegistering(false);locked.current=false;setBusy(false);}
  }
  const errors:Partial<Record<Field,string>>=done?{}:{
    name:nameError(name),
    mobile:mobileError(mobile),
    mobileOtp:mobileError(mobile)?'':otpError(challenges.mobile,'mobile number'),
    email:emailError(email),
    emailOtp:emailError(email)?'':otpError(challenges.email,'email'),
    course:!courseId?'Select a course.':!quoteBusy&&!quote&&catalogue.data?'The fee for this course is unavailable. Please choose another course.':'',
    captcha:captchaBusy?'':!captcha?'CAPTCHA did not load. Tap the refresh button.':!/^\d{5}$/.test(captchaAnswer)?'Enter the 5 digits shown in the image.':'',
  };
  const shown=(f:Field)=>touched[f]?errors[f]||'':'';
  const boxClass=(f:Field,extra='')=>`input-box${extra}${shown(f)?' has-error':''}`;
  const aria=(f:Field)=>shown(f)?{'aria-invalid':true,'aria-describedby':'err-'+f}:{};
  const fieldError=(f:Field)=>shown(f)?h('p',{className:'field-error',id:'err-'+f,role:'alert'},shown(f)):null;
  function otpLabel(channel:OtpChannel){const c=challenges[channel],s=Math.max(0,Math.ceil((c.retryAt-now)/1000));if(c.verified)return '✓ Verified';if(c.verifying)return 'Verifying…';return s>0?`Resend in ${s}s`:c.target?"Resend OTP":"Send OTP";}
  return <>
{registering&&<div className="safal-welcome-overlay" role="status" aria-live="polite"><div className="safal-welcome-panel"><div className="safal-welcome-spinner"/><h2>Completing your registration</h2><p>Please keep this page open while we verify your registration.</p></div></div>}
{done&&enrollmentStatus==='ENROLLED'&&<div className="safal-welcome-overlay" role="dialog" aria-modal="true" aria-labelledby="safal-welcome-title"><div className="safal-welcome-panel"><div className="safal-welcome-check" aria-hidden="true">✓</div><h2 id="safal-welcome-title">Registration Successful!</h2><p>Your course enrolment is confirmed.</p><div className="safal-welcome-details"><strong>{confirmation?.courseName||selected?.title||'Selected course'}</strong>{confirmation?.batchName&&<p>Assigned batch: {confirmation.batchName}</p>}</div><p>{confirmation?.emailSent===true?'Your account details have been sent to your registered email.':confirmation?.emailSent===false?'Your account is ready, but the welcome email could not be sent. Sign in using OTP or reset your password.':'Sign in to view your course and batch details.'}</p><a autoFocus className="safal-welcome-link" href={lmsLoginUrl}>Continue to LMS →</a></div></div>}
{h("section",{"className": "registration-section student-registration"} ,
h("div",{"className": "registration-wrapper"} ,
h("div",{"className": "registration-left", "aria-hidden": true}),
h("div",{"className": "registration-right"} ,
h("div",{"className": "register-container"} ,
h("div",{"className": "register-top"} ,
h("h2",{} ,
" ",
h("span",{"style": {"color": "#166bff"}} ,
"Set Up"),
" Your Account"),
h("p",{} ,
"\r\n                            Join SAFAL and take the next step towards an AI-ready future.\r\n                        ")),
h("form",{"id": "regForm", "data-live-otp": "true", onSubmit: submit} ,
h("div",{"className": "form-row"} ,
h("div",{"className": "form-group"} ,
h("label",{} ,
"\r\n                                    Full Name ",
h("span",{} ,
"*")),
h("div",{"className": boxClass('name')} ,
h("i",{"className": "fa-regular fa-user"}),
h("input",{"type": "text", "placeholder": "Enter your full name", "id": "txtName", autoComplete:"name", maxLength:100, ...aria('name'), value:name, disabled:busy||done, onBlur:()=>touch('name'), onChange:(e:React.ChangeEvent<HTMLInputElement>)=>{setName(e.target.value);setError('');}})),fieldError('name')),
h("div",{"className": "form-group"} ,
h("label",{} ,
"\r\n                                    Mobile Number ",
h("span",{} ,
"*")),
h("div",{"className": boxClass('mobile')} ,
h("i",{"className": "fa-solid fa-phone"}),
h("span",{className:"mobile-prefix","aria-hidden":true},"+91"),
h("input",{"type": "tel", "placeholder": "Mobile number", "id": "txtMobile", autoComplete:"tel-national", ...aria('mobile'), value:mobile, disabled:busy||done, onBlur:()=>touch('mobile'), onChange:(e:React.ChangeEvent<HTMLInputElement>)=>change("mobile",e.target.value), "maxLength": "10", "inputMode": "numeric"})),fieldError('mobile'))),
h("div",{"className": "form-group full"} ,
h("label",{} ,
"\r\n                                OTP Verification (Mobile) ",
h("span",{} ,
"*")),
h("div",{"className": "otp-wrap"} ,
h("div",{"className": boxClass('mobileOtp')} ,
h("i",{"className": "fa-solid fa-shield-halved"}),
h("input",{"type": "text", "placeholder": "6-digit OTP", "id": "txtOTP", autoComplete:"one-time-code", ...aria('mobileOtp'), value:challenges.mobile.code, disabled:busy||done||challenges.mobile.verified, onChange:(e:React.ChangeEvent<HTMLInputElement>)=>editOtp("mobile",e.target.value), "maxLength": "6", "inputMode": "numeric"})),
h("button",{"className": challenges.mobile.verified ? "otp-btn is-verified" : "otp-btn", "id": "btnOtp", "type": "button", disabled:busy||done||challenges.mobile.verified||challenges.mobile.verifying||challenges.mobile.retryAt>now, onClick:()=>void send("mobile")} ,
otpLabel("mobile"))),otpNotice("mobile"),fieldError('mobileOtp')),
h("div",{"className": "form-group full"} ,
h("label",{} ,
"\r\n                                Email ID ",
h("span",{} ,
"*")),
h("div",{"className": boxClass('email')} ,
h("i",{"className": "fa-regular fa-envelope"}),
h("input",{"type": "email", "placeholder": "Enter your email address", "id": "txtEmail", autoComplete:"email", maxLength:320, ...aria('email'), value:email, disabled:busy||done, onBlur:()=>touch('email'), onChange:(e:React.ChangeEvent<HTMLInputElement>)=>change("email",e.target.value)})),fieldError('email')),
email.trim() && h("div",{className:"form-group full"},h("label",{},"OTP Verification (Email) ",h("span",{},"*")),h("div",{className:"otp-wrap"},h("div",{className:boxClass('emailOtp')},h("i",{className:"fa-solid fa-shield-halved"}),h("input",{id:"txtEmailOTP",type:"text",placeholder:"6-digit OTP",...aria('emailOtp'),maxLength:6,inputMode:"numeric",autoComplete:"one-time-code",value:challenges.email.code,disabled:busy||done||challenges.email.verified,onChange:(e:React.ChangeEvent<HTMLInputElement>)=>editOtp("email",e.target.value)})),h("button",{className:"otp-btn",type:"button",disabled:busy||done||challenges.email.verified||challenges.email.verifying||challenges.email.retryAt>now,onClick:()=>void send("email")},otpLabel("email"))),otpNotice("email"),fieldError('emailOtp')),
h("div",{"className": "form-row"} ,
h("div",{"className": "form-group"} ,
h("label",{} ,
"\r\n                                    Select Course ",
h("span",{} ,
"*")),
h("div",{"className": boxClass('course')} ,
h("i",{"className": "fa-solid fa-book-open"}),
h("select",{"id": "ddlCourse",...aria('course'),onBlur:()=>touch('course'),value:courseId,disabled:busy||done||!catalogue.data,onChange:(e:React.ChangeEvent<HTMLSelectElement>)=>{chooseCourse(e.target.value);touch('course');setError('');}} ,
h("option",{"value": ""} ,
"\r\n                                            Select course\r\n                                        "),...(catalogue.data?.items??[]).map(c=>h("option",{key:c.id,value:c.id},c.title)))),catalogue.error?h("p",{className:"field-error",role:"alert"},catalogue.error):fieldError('course')),
h("div",{"className": "form-group"} ,
h("label",{} ,
"\r\n                                    Course Fee ",
h("i",{"style": {"color": "red"}} ,
"(Inclusive of 18% GST)")),
h("div",{"className": "input-box"} ,
h("i",{"className": "fa-solid fa-indian-rupee-sign"}),
h("input",{"type": "text", "value": quoteBusy?"Loading…":money(quote?.totalPaise), "readOnly": true, "id": "txtCourseAmt"})))),
h("div",{"className": "coupon-box"} ,
h("div",{"className": "coupon-title"} ,
h("i",{"className": "fa-solid fa-tag"}),
"\r\n\r\n                                Apply Discount Coupon\r\n\r\n                            "),
h("div",{"className": "coupon-right"} ,
h("input",{"type": "text", "placeholder": "Enter coupon code", "id": "txtCouponCode",value:coupon,maxLength:40,disabled:busy||done||!courseId,onChange:(e:React.ChangeEvent<HTMLInputElement>)=>changeCoupon(e.target.value.toUpperCase())}),
h("button",{"type": "button", "id": "btnApplyCoupon", disabled:busy||done||quoteBusy||!courseId||!coupon.trim(),onClick:()=>void loadQuote(courseId,coupon.trim())} ,
"\r\n\r\n                                    Apply\r\n\r\n                                "))),
h("div",{"className": "form-group full", "style": {"marginTop": "10px"}} ,
h("label",{} ,
"\r\n                                Enter Captcha ",
h("span",{} ,
"*")),
h("div",{"className": "captcha-wrap"} ,
h("div",{"className": "captcha-code", "id": "captchaCode"},captcha?h("img",{src:captcha.image,alt:"Five-digit CAPTCHA",style:{width:"100%",height:"auto",maxHeight:"42px",objectFit:"contain"}}):h("span",{style:{fontSize:"11px",letterSpacing:"normal"}},captchaBusy?"Loading…":"Refresh code")),
h("button",{"type": "button", "className": "captcha-refresh", "id": "btnRefreshCaptcha", "title": "Refresh Captcha", disabled:busy||done||captchaBusy,onClick:()=>void refreshCaptcha()} ,
h("i",{"className": "fa-solid fa-rotate"})),
h("div",{"className": boxClass('captcha',' captcha-input')} ,
h("i",{"className": "fa-solid fa-shield-halved"}),
h("input",{"type": "text", "id": "txtCaptcha", "placeholder": "5 digits", "autoComplete": "off",...aria('captcha'),onBlur:()=>touch('captcha'),value:captchaAnswer,disabled:busy||done||!captcha,maxLength:5,inputMode:"numeric",onChange:(e:React.ChangeEvent<HTMLInputElement>)=>{setCaptchaAnswer(e.target.value.replace(/\D/g,"").slice(0,5));setError('');}}))),
captchaError?h("p",{"id": "captchaMsg",className:"field-error",role:"alert"},captchaError):fieldError('captcha')),
h("span",{"id": "spnCouponMsg",role:"status",style:{fontSize:"12px",color:couponError?"#b91c1c":"#475569"}},couponError||(appliedCoupon&&quote?`Coupon applied: ₹${money(quote.discountPaise)} discount.`:selected?.websiteFeePaise===null?"Fee not configured.":"")),
error && h("p",{role:"alert",className:"form-error"},h("i",{className:"fa-solid fa-circle-exclamation","aria-hidden":true}),error),
!done && courseId && h("p",{},h("a",{href:"/student/login?course="+encodeURIComponent(courseId)},"Already registered? Sign in to purchase or resume payment.")),
!done && h("p",{role:"status",style:{fontSize:"12px",fontWeight:400}},(quote?.totalPaise===0?'Free course: registration includes automatic batch enrolment.':'Payment is verified before account creation and automatic batch enrolment.')),
done && enrollmentStatus==='ENROLLED' && confirmation && h("p",{role:"status",style:{fontSize:"13px"}},confirmation.emailSent===true?"Account details sent to your registered email.":confirmation.emailSent===false?"Welcome email could not be sent. You can sign in with OTP.":"Your account and enrolment are ready."),
done && h("p",{role:"status",style:{fontSize:"13px",fontWeight:400}},(enrollmentStatus==='ENROLLED'?'Course enrolled. ':'Registration verified. Complete payment to create your account. '),enrollmentStatus==="ENROLLED"&&h("a",{href:lmsLoginUrl},"Continue to login")),
paymentNotice && h("p",{role:"status",style:{fontSize:"13px"}},paymentNotice),
payment && h("p",{role:"status"},`Order amount: ₹${money(payment.totalPaise)}`),
payment && h("button",{type:"button",className:"otp-btn",disabled:busy,onClick:()=>void retry(true)},"Check payment status"),
payment && h("button",{type:"button",className:"otp-btn",disabled:busy,onClick:()=>{clearIntent();setPayment(null);setDone(false);setEnrollmentStatus(null);setPaymentNotice('');setConfirmation(null);void refreshCaptcha();}},"Start another registration"),
h("div",{"className": "register-action"} ,
h("button",{"type": "button", "className": "register-btn", "id": "btnRegister", "aria-label":payment?"Retry checkout":quote?.totalPaise===0?"Register and enrol in free course":"Register and pay", disabled:busy||(done&&!payment), onClick:()=>void (payment?retry():submitAccount())} ,
h("i",{"className": "fa-solid fa-lock"}),
(payment?"Pay / Retry Payment":quote?.totalPaise===0?"Register & Enrol":"Register & Pay"))),
h("div",{"className": "secure-text"} ,
h("i",{"className": "fa-solid fa-lock"}),
"\r\n\r\n                            Secure Cashfree checkout. Course access follows verified payment.\r\n\r\n                        "))))))}
  </>;
}
