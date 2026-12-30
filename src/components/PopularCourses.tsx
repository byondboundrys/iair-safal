import { Link } from 'react-router-dom';
import { PopularSkeleton } from './Skeletons';
import { duration, usePublicData, type PublicCourse } from '../services/publicCatalogue';
import { streamLabels, streamGlyphs } from '../data/courses';

const styles: Record<string, {label:string;color:string;imageClass:string}> = {
 business:{label:'Business',color:'#4e8ae2',imageClass:'ci-1'},
 finance:{label:'Finance',color:'#7b5ec3',imageClass:'ci-2'},
 commerce:{label:'Commerce',color:'#61ab8f',imageClass:'ci-3'},
 engineering:{label:'Engineering',color:'#fcac7e',imageClass:'ci-4'},
 agriculture:{label:'Agriculture',color:'#5689c7',imageClass:'ci-4'},
 healthcare:{label:'Sciences',color:'#8cb370',imageClass:'ci-4'},
};
const catalogue='/safal/exploreaicourses';
export default function PopularCourses(){
 const {data,error}=usePublicData<{items:PublicCourse[]}>('courses');
 const items=(data?.items??[]).slice(0,6);
 return <section className="courses-section" id="courses">
  <div className="container-fluid px-4 px-lg-5">
   <div className="section-head">
    <div><h2 className="section-title">Popular AI Courses</h2><p className="section-subtitle">Explore programmes available for enrolment.</p></div>
    <Link to={catalogue} className="btn btn-outline-view" style={{position:'relative',top:'-13px'}}>View All Courses <i className="bi bi-arrow-right ms-1"/></Link>
   </div>
   {error?<p role="alert">{error}</p>:!data?<PopularSkeleton/>:items.length===0?<p role="status">No courses are currently published.</p>:
    <div className="row g-4">{items.map(c=>{
     const stream=c.stream??'';
     const style=styles[stream];
     const path='/courses/'+encodeURIComponent(c.slug);
     return <div className="col-md-2 col-lg-2" key={c.id}>
      <div className="course-card" style={{height:'100%',display:'flex',flexDirection:'column'}}>
       <Link to={path} className={`course-image ${style?.imageClass??'ci-4'}`} aria-label={`View ${c.title}`}>
        {c.thumbnailUrl?<img src={c.thumbnailUrl} width="100%" alt="" loading="lazy"/>:<div style={{height:'100%',minHeight:100,display:'grid',placeItems:'center'}}><i className={`bi ${streamGlyphs[stream]??'bi-mortarboard'}`} style={{fontSize:36}} aria-hidden="true"/></div>}
       </Link>
       <div className="course-body" style={{flex:1,display:'flex',flexDirection:'column'}}>
        <span className="course-category" style={{color:style?.color??'#5689c7'}}>{style?.label??streamLabels[stream]??(stream||'AI Course')}</span>
        <h3 className="course-title"><Link to={path} style={{color:'inherit',textDecoration:'none'}}>{c.title}</Link></h3>
        <div className="course-meta" style={{marginTop:'auto',display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}><span><i className="bi bi-clock"/> {duration(c)}</span>{c.websiteFeePaise===0&&<span className="badge rounded-pill" style={{background:'#e7f6ec',color:'#1e7a3c',fontWeight:600}}>Free</span>}</div>
        <Link to={'/registration/student?course='+encodeURIComponent(c.id)} className="btn btn-enroll-card w-100">Enroll Now</Link>
       </div>
      </div>
     </div>;
    })}</div>}
  </div>
 </section>;
}
