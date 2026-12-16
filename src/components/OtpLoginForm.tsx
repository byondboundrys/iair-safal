import { useEffect, useRef, useState, type FormEvent } from 'react';
import { requestCode, verifyCode, type OtpChannel } from '../services/otpApi';
import { websiteConfig } from '../services/websiteApi';
import SiteLink from './SiteLink';
import '../styles/website-auth.css';

export default function OtpLoginForm() {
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
      await verifyCode(channel, target, code);
      // The LMS API sets its existing HttpOnly refresh cookie. Do not put tokens in URLs or browser storage.
      setSignedIn(true); setCode(''); setNotice('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Verification failed.'); }
    finally { locked.current = false; setBusy(false); }
  }
  if (signedIn) return <div className="login-form" role="status">
    <p>OTP verified successfully.</p>
    {websiteConfig.lmsUrl ? <a className="otp-btn" href={websiteConfig.lmsUrl}>Continue to LMS</a> :
      <p>The LMS portal URL is not configured. Contact your administrator.</p>}
  </div>;
  return <form className="login-form" id="loginForm" data-live-otp="true" onSubmit={submit}>
    <div className="website-auth-tabs" role="group" aria-label="Sign-in method">
      <button type="button" disabled={busy} aria-pressed={channel==='mobile'} onClick={()=>reset('mobile')}>Mobile OTP</button>
      <button type="button" disabled={busy} aria-pressed={channel==='email'} onClick={()=>reset('email')}>Email OTP</button>
    </div>
    <label htmlFor="otpIdentity" className="field-label">{channel==='mobile'?'Mobile Number':'Email Address'}</label>
    <div className="phone-input">
      {channel==='mobile' && <div className="country-code">+91</div>}
      <input id="otpIdentity" type={channel==='mobile'?'tel':'email'} autoComplete={channel==='mobile'?'tel-national':'email'}
        inputMode={channel==='mobile'?'numeric':'email'} maxLength={channel==='mobile'?10:320}
        placeholder={channel==='mobile'?'Enter your mobile number':'Enter your email address'} value={value}
        disabled={busy || !!target} onChange={e=>setValue(channel==='mobile'?e.target.value.replace(/\D/g,''):e.target.value)} required />
    </div>
    {target && <>
      <label className="field-label" htmlFor="signInCode">Enter OTP</label>
      <div className="phone-input"><input id="signInCode" inputMode="numeric" autoComplete="one-time-code"
        maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))} disabled={busy} required /></div>
      <div style={{display:'flex',justifyContent:'space-between',margin:'12px 0'}}>
        <button type="button" disabled={busy} onClick={()=>reset()}>Change {channel}</button>
        <button type="button" id="resendOtpBtn" disabled={busy || seconds>0} onClick={()=>void send(true)}>
          {seconds>0?`Resend in ${seconds}s`:'Resend OTP'}
        </button>
      </div>
    </>}
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert" className="validation-error show">{error}</p>}
    <button type="submit" className="otp-btn" disabled={busy || (!!target && code.length!==6)}>
      {busy?'Please wait…':target?'Verify OTP':'Send OTP'}
    </button>
    <p className="terms">New to SAFAL? <SiteLink href="/registration/student">Create your learner account</SiteLink>.</p>
    <p className="terms">By continuing, you agree to our <SiteLink href="/safal/termsconditions">Terms &amp; Conditions</SiteLink> and <SiteLink href="/safal/privacypolicy">Privacy Policy</SiteLink>.</p>
  </form>;
}
