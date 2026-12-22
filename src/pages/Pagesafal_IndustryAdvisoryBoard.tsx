import { IndustryMembers } from "../components/WebsiteMembers";
import { h } from "../components/element";

export default function Pagesafal_IndustryAdvisoryBoard() {
  return <>
{h("section",{"className": "hero-section", "style": {"backgroundImage": "url(\"/SAFAL/img/LEADERSHIP.png\")", "backgroundRepeat": "no-repeat", "backgroundSize": "cover", "backgroundPosition": "100%"}} ,
h("div",{"className": "hero-bg-grid"}),
h("div",{"className": "hero-overlay"}),
h("div",{"className": "container-fluid px-4 px-lg-5"} ,
h("div",{"className": "row align-items-center hero-row"} ,
h("div",{"className": "col-lg-6 hero-left"} ,
h("span",{"className": "eyebrow-badge", "style": {"color": "black", "opacity": "0"}} ,
h("i",{"className": "bi bi-stars me-1"}),
"    Industry Advisors "),
h("h1",{"className": "hero-heading"} ,
h("span",{"className": "text-blue"} ,
"Industry Advisors")),
h("p",{"className": "hero-subtitle", "style": {"color": "black"}} ,
"\r\n                    Our Industry Advisors brings together distinguished leaders and experts who provide strategic guidance and thought leadership to advance IAiR's mission and impact.\r\n                ")),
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
<IndustryMembers />
{h("section",{"className": "advisory-quote-section", "style": {"opacity": "0"}} ,
h("div",{"className": "advisory-quote-box"} ,
h("div",{"className": "quote-left"} ,
h("div",{"className": "quote-icon"} ,
h("i",{"className": "fa-solid fa-quote-left"})),
h("div",{"className": "quote-content"} ,
h("h2",{} ,
"\r\n                    Guided by expertise.\r\n                    Driven by impact.\r\n                "),
h("p",{} ,
"\r\n                    Our Advisors Board plays a vital role in shaping\r\n                    IAiR’s vision and building a responsible AI future for all.\r\n                "))),
h("div",{"className": "quote-right"} ,
h("div",{"className": "quote-users-icon"} ,
h("i",{"className": "fa-solid fa-users"})))))}
  </>;
}
