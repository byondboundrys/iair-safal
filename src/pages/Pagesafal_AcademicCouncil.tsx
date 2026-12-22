import { AcademicMembers } from "../components/WebsiteMembers";
import routeCss0 from "../styles/Pagesafal_AcademicCouncil.css?inline";
import { useRouteStyles } from "../components/useRouteStyles";
import { h } from "../components/element";


export default function Pagesafal_AcademicCouncil() {
  useRouteStyles([routeCss0]);
  return <>
{h("section",{"className": "hero-section", "style": {"backgroundImage": "url(\"/SAFAL/img/academic-banner.png\")", "backgroundRepeat": "no-repeat", "backgroundSize": "cover", "backgroundPosition": "100%"}} ,
h("div",{"className": "hero-bg-grid"}),
h("div",{"className": "hero-overlay"}),
h("div",{"className": "container-fluid px-4 px-lg-5"} ,
h("div",{"className": "row align-items-center hero-row"} ,
h("div",{"className": "col-lg-6 hero-left"} ,
h("span",{"className": "eyebrow-badge", "style": {"color": "black", "opacity": "0"}} ,
h("i",{"className": "bi bi-stars me-1"}),
" ACADEMIC COUNCIL "),
h("h1",{"className": "hero-heading"} ,
h("span",{"className": "text-blue"} ,
"ACADEMIC COUNCIL")),
h("p",{"className": "hero-subtitle", "style": {"color": "black"}} ,
"\r\n                    IAiR  Academic Council brings together experienced academicians, industry experts and domain leaders who provide academic guidance, ensure excellence and drive innovation in AI education and research.\r\n                ")),
h("div",{"className": "col-lg-6 hero-right"} ,
h("div",{"className": "hero-image-wrap"} ,
h("div",{"className": "hero-student-image"}),
h("div",{"className": "floating-card card-healthcare", "style": {"opacity": "0"}} ,
h("div",{"className": "fc-icon"} ,
h("i",{"className": "bi bi-heart-pulse-fill"})),
h("div",{"className": "fc-text"} ,
"AI for Healthcare")),
h("div",{"className": "floating-card card-engineering", "style": {"opacity": "0"}} ,
h("div",{"className": "fc-icon"} ,
h("i",{"className": "bi bi-gear-fill"})),
h("div",{"className": "fc-text"} ,
"AI for Engineering")),
h("div",{"className": "floating-card card-finance", "style": {"opacity": "0"}} ,
h("div",{"className": "fc-icon"} ,
h("i",{"className": "bi bi-graph-up-arrow"})),
h("div",{"className": "fc-text"} ,
"AI for Finance")))))))}
<AcademicMembers />
  </>;
}
