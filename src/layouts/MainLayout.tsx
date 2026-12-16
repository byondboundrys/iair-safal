import { Outlet, useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import FooterCTA from '../components/FooterCTA';
import FloatingActions from '../components/FloatingActions';
import SharedDialogs from '../components/SharedDialogs';
import { useInteractions } from '../components/useInteractions';
export default function MainLayout(){
  const location=useLocation();
  useLayoutEffect(()=>{
    if(location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0,0);
  },[location.key,location.hash]);
  useInteractions();
  return <><FloatingActions/><Header/><div id="migration-notice" className="migration-notice" tabIndex={-1} role="status" hidden/><main className="content-area"><Outlet/></main><FooterCTA/><Footer/><SharedDialogs/></>;
}
