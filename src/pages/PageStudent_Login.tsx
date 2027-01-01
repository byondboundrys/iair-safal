import routeCss0 from "../styles/PageStudent_Login.css?inline";
import { useRouteStyles } from "../components/useRouteStyles";
import { h } from "../components/element";


import { useEffect, useRef, useState, type FormEvent } from 'react';
import { resumePayment, openPayment, paymentStatus, saveIntent, clearIntent, type PaymentIntent } from '../services/paymentApi';
import { requestCode, verifyCode, type OtpChannel } from '../services/otpApi';
import { websiteConfig } from '../services/websiteApi';
export default function PageStudent_Login() {
  useRouteStyles([routeCss0]);
  const [channel, setChannel] = useState<OtpChannel>('mobile');
  const [value, setValue] = useState('');
  const [target, setTarget] = useState('');
  const [code, setCode] = useState('');
  const [retryAt, setRetryAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const locked = useRef(false);
  const courseId=new URLSearchParams(location.search).get('course');
  const [access,setAccess]=useState('');
  const [intent,setIntent]=useState<PaymentIntent|null>(null);
  const [coupon,setCoupon]=useState('');
  const [paymentDone,setPaymentDone]=useState(false);
  async function continuePayment(checkOnly=false){
    if(locked.current||!courseId||!access)return;
    locked.current=true;setBusy(true);setError('');
    try{
      let current=intent;
      if(!current){
        const result=await resumePayment(access,courseId,coupon.trim());
        if(result.enrollmentStatus==='ENROLLED'){setPaymentDone(true);setNotice('Course enrolled. Continue to LMS.');return;}
        if(!result.payment)throw new Error('Checkout not available.');
        current=result.payment;setIntent(current);saveIntent(current);
        setNotice(`Order amount: ₹${(current.totalPaise/100).toFixed(2)}. Select Pay to continue.`);
        return;
      }
      const result=await (checkOnly?paymentStatus(current):openPayment(current));
      if(result.status==='FULFILLED'){clearIntent();setPaymentDone(true);setIntent(null);setNotice('Payment verified and course enrolled.');}
      else setNotice(result.message??'Payment not yet confirmed. Retry or check status.');
    }catch(e){setError(e instanceof Error?e.message:'Payment failed.');}
    finally{locked.current=false;setBusy(false);}
  }
  const seconds = Math.max(0, Math.ceil((retryAt - now) / 1000));
  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  function reset(next: OtpChannel = channel) {
    setChannel(next); setValue(''); setTarget(''); setCode(''); setRetryAt(0);
    setNotice(''); setError('');
  }
  function normalize() {
    const raw = value.trim();
    if (channel === 'mobile') {
      if (!/^[6-9]\d{9}$/.test(raw)) throw new Error('Enter a valid 10-digit Indian mobile number.');
      return '+91' + raw;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) throw new Error('Enter a valid email address.');
    return raw.toLowerCase();
  }
  async function send(resend = false) {
    if (locked.current || (resend && seconds > 0)) return;
    locked.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const destination = resend ? target : normalize();
      const result = await requestCode(channel, destination);
      setTarget(destination); setCode(''); setNow(Date.now()); setRetryAt(Date.now() + 60000);
      setNotice(result.message || 'If your account is registered, a code has been requested.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not request OTP.'); }
    finally { locked.current = false; setBusy(false); }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); event.stopPropagation();
    if (!target) { await send(); return; }
    if (locked.current) return;
    if (!/^\d{6}$/.test(code)) { setError('Enter the six-digit OTP.'); return; }
    locked.current = true; setBusy(true); setError('');
    try {
      const login=await verifyCode(channel, target, code);
      setAccess(login.accessToken);
      // The LMS API sets its existing HttpOnly refresh cookie. Do not put tokens in URLs or browser storage.
      setSignedIn(true); setCode(''); setNotice('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Verification failed.'); }
    finally { locked.current = false; setBusy(false); }
  }
  return <>
{h("div",{"className": "login-page"} ,
h("main",{"className": "login-main"} ,
h("section",{"className": "visual-section"} ,
h("div",{"className": "visual-inner"} ,
h("div",{"className": "hero-content"} ,
h("h2",{"className": "hero-title"} ,
"\r\n                            Welcome Back",
h("br",{}),
"\r\n                            to Your\r\n                            ",
h("span",{"className": "highlight"} ,
"Learning"),
"\r\n                            Journey!\r\n                        "),
h("p",{"className": "hero-description"} ,
"\r\n                            Access your courses, track your progress,\r\n                            attend live classes and explore new opportunities\r\n                            with IAiR.\r\n                        "),
h("div",{"className": "feature-list"} ,
h("div",{"className": "feature"} ,
h("div",{"className": "feature-icon"} ,
h("i",{"className": "fa-solid fa-graduation-cap"})),
h("div",{"className": "feature-text"} ,
h("strong",{} ,
"Learn"),
h("span",{} ,
"at your own pace"))),
h("div",{"className": "feature"} ,
h("div",{"className": "feature-icon"} ,
h("i",{"className": "fa-solid fa-chart-column"})),
h("div",{"className": "feature-text"} ,
h("strong",{} ,
"Track"),
h("span",{} ,
"your progress"))),
h("div",{"className": "feature"} ,
h("div",{"className": "feature-icon"} ,
h("i",{"className": "fa-solid fa-book-open"})),
h("div",{"className": "feature-text"} ,
h("strong",{} ,
"Attend"),
h("span",{} ,
"live and recorded classes"))),
h("div",{"className": "feature"} ,
h("div",{"className": "feature-icon"} ,
h("i",{"className": "fa-solid fa-award"})),
h("div",{"className": "feature-text"} ,
h("strong",{} ,
"Earn"),
h("span",{} ,
"certificates and grow"))))),
h("div",{"className": "student-wrap"} ,
h("img",{"src": "/SAFAL/img/student-img.webp", "className": "student-image", "alt": "", "loading": "lazy"})),
h("div",{"className": "hand-text"} ,
"\r\n                        AI Skills",
h("br",{}),
"\r\n                        for a Brighter Tomorrow\r\n                    "),
h("div",{"className": "quote-card"} ,
h("p",{} ,
"\r\n                            The future belongs to those who learn,\r\n                            unlearn and upskill.\r\n                        "),
h("div",{"className": "quote-line"})))),
h("section",{"className": "form-section"} ,
h("div",{"className": "login-card"} ,
h("div",{"className": "login-heading"} ,
h("h1",{} ,
"Login"),
h("p",{} ,
"\r\n                            Enter your mobile number to receive a\r\n                            One-Time Password (OTP) and securely access\r\n                            your account.\r\n                        ")),
h("form",{"className": "login-form", "id": "loginForm", "data-live-otp":"true", onSubmit:submit} ,
h("label",{"className": "field-label"} ,
channel==="mobile"?"Mobile Number":"Email Address"),
h("div",{"className": "phone-input", "id": "mobileBox"} ,
channel==="mobile" && h("div",{"className": "country-code"} ,
"\r\n                                +91\r\n                            "),
h("input",{"type": channel==="mobile"?"tel":"email", "id": "mobileNumber", "maxLength": channel==="mobile"?10:320, "inputMode": channel==="mobile"?"numeric":"email", "placeholder": channel==="mobile"?"Enter your mobile number":"Enter your email address", "autoComplete": channel==="mobile"?"tel":"email", value, disabled:busy||!!target||signedIn, onChange:(e:React.ChangeEvent<HTMLInputElement>)=>setValue(channel==="mobile"?e.target.value.replace(/\D/g,""):e.target.value)})),
h("div",{"id": "mobileError", "className": "validation-error"+(error?" show":""),role:"alert"},error),
(target&&!signedIn) && h("div",{},h("label",{className:"field-label",htmlFor:"signInCode"},"Enter OTP"),h("div",{className:"phone-input"},h("input",{id:"signInCode",type:"text",inputMode:"numeric",autoComplete:"one-time-code",maxLength:6,value:code,disabled:busy,onChange:(e:React.ChangeEvent<HTMLInputElement>)=>setCode(e.target.value.replace(/\D/g,""))})),h("p",{className:"terms"},h("button",{type:"button",disabled:busy||seconds>0,onClick:()=>void send(true)},seconds>0?`Resend in ${seconds}s`:"Resend OTP")," ",h("button",{type:"button",disabled:busy,onClick:()=>reset()},"Change "+channel))),
notice && h("p",{role:"status"},notice),
!signedIn && h("button",{"type": "submit", "className": "otp-btn", "id": "sendOtpBtn", disabled:busy|| (!!target&&code.length!==6)} ,
h("span",{} ,
busy?"Please wait…":target?"Verify OTP":"Send OTP"),
h("i",{"className": "fa-solid fa-arrow-right"})),
signedIn && courseId && !paymentDone && h("div",{},!intent&&h("input",{placeholder:"Discount coupon (optional)",value:coupon,maxLength:40,onChange:(e:React.ChangeEvent<HTMLInputElement>)=>setCoupon(e.target.value)}),h("button",{type:"button",className:"otp-btn",disabled:busy,onClick:()=>void continuePayment()},intent?"Pay / Retry Payment":"Prepare course checkout"),intent&&h("button",{type:"button",disabled:busy,onClick:()=>void continuePayment(true)},"Check payment status")),
signedIn && h("p",{role:"status"},"OTP verified successfully. ",websiteConfig.lmsUrl?h("a",{href:websiteConfig.lmsUrl},"Continue to LMS"):"LMS URL is not configured."),
!target && !signedIn && h("p",{className:"terms"},h("button",{type:"button",disabled:busy,onClick:()=>reset(channel==="mobile"?"email":"mobile"),style:{background:"none",border:0,padding:0,color:"#166bff",cursor:"pointer",font:"inherit"}},channel==="mobile"?"Use email instead":"Use mobile instead")),
h("p",{"className": "terms"} ,
"\r\n\r\n                            By continuing, you agree to our\r\n\r\n                            ",
h("a",{"href": "/safal/TermsConditions"} ,
"\r\n                                Terms & Conditions\r\n                            "),
"\r\n\r\n                            and\r\n\r\n                            ",
h("a",{"href": "/safal/PrivacyPolicy"} ,
"\r\n                                Privacy Policy\r\n                            "),
".\r\n\r\n                        ")),
h("div",{"className": "security-box"} ,
h("div",{"className": "security-item"} ,
h("i",{"className": "fa-solid fa-shield-halved"}),
h("span",{} ,
"\r\n                                Secure",
h("br",{}),
"\r\n                                & Encrypted\r\n                            ")),
h("div",{"className": "security-item"} ,
h("i",{"className": "fa-solid fa-bolt"}),
h("span",{} ,
"\r\n                                Quick",
h("br",{}),
"\r\n                                Access\r\n                            ")),
h("div",{"className": "security-item"} ,
h("i",{"className": "fa-solid fa-user-graduate"}),
h("span",{} ,
"\r\n                                Student",
h("br",{}),
"\r\n                                Friendly\r\n                            "))),
h("div",{"className": "help-box"} ,
h("h3",{} ,
"Need Help?"),
h("p",{} ,
"\r\n                            For any login issues, please contact our\r\n                            support team.\r\n                        "),
h("div",{"className": "contact-row"} ,
h("div",{"className": "contact-item"} ,
h("i",{"className": "fa-regular fa-envelope"}),
h("span",{} ,
"\r\n                                    info@iair.org.in\r\n                                ")),
h("div",{"className": "contact-item"} ,
h("i",{"className": "fa-solid fa-phone"}),
h("span",{} ,
"\r\n                                    +91-8796578540\r\n                                "))))))))}
  </>;
}
