import { h } from "../components/element";

export default function FooterCTA() {
  return <>
{h("section",{"className": "cta-footer"} ,
h("div",{"className": "cta-container"} ,
h("div",{"className": "cta-content"} ,
h("h2",{} ,
"\n                    Let’s Build India’s AI Future, Together\n                "),
h("p",{} ,
"\n                    Partner with IAiR and be a part of the mission to empower\n                    learners, educators and institutions across the nation.\n                ")),
h("div",{"className": "cta-boxes"} ,
h("div",{"className": "cta-card"} ,
h("i",{"className": "bi bi-bank"}),
h("h4",{} ,
"For Universities")),
h("div",{"className": "cta-card"} ,
h("i",{"className": "bi bi-bank"}),
h("h4",{} ,
"For Government")),
h("div",{"className": "cta-card"} ,
h("i",{"className": "bi bi-briefcase-fill"}),
h("h4",{} ,
"For Industry")),
h("div",{"className": "cta-card"} ,
h("i",{"className": "bi bi-mortarboard-fill"}),
h("h4",{} ,
"For Students")))))}
  </>;
}
