import { LiveCourse, LegacyCourse, legacyCoursePaths } from './components/LiveCatalogue';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import SiteLink from './components/SiteLink';
import { routes } from './pages/routes';
import { canonicalPath } from './pages/routePaths';
import { websiteConfig } from './services/websiteApi';
const entries=Object.entries(routes).map(([path,loader])=>({path,Page:lazy(loader)}));
function NotFound(){return <main className="container py-5"><h1>Page not available in this migration</h1><p><SiteLink href="/">Return to SAFAL</SiteLink> · <a href={websiteConfig.iairUrl}>IAiR website</a></p></main>;}
function WebsiteRoutes(){
  const location=useLocation();
  const path=canonicalPath(location.pathname);
  if(path && location.pathname!==path)return <Navigate replace to={path+location.search+location.hash}/>;
  return <Suspense fallback={<p role="status" className="p-4">Loading SAFAL…</p>}>
    <Routes location={location} key={location.pathname+location.search}>
      <Route element={<MainLayout/>}>
        {entries.map(({path,Page})=><Route key={path} path={path} element={legacyCoursePaths.has(path)?<LegacyCourse path={path}/>:<Page/>}/>)}
        <Route path="/courses/:slug" element={<LiveCourse/>}/>
      </Route>
      <Route path="*" element={<NotFound/>}/>
    </Routes>
  </Suspense>;
}
export default function App(){return <BrowserRouter><WebsiteRoutes/></BrowserRouter>;}
