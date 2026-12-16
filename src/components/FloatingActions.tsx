import { h } from "../components/element";

export default function FloatingActions() {
  return <>
{h("div",{"className": "iair-floating-actions"} ,
h("a",{"href": "https://calendar.google.com/appointments/schedules/AcZssZ1MpxhV1lTuLS5khv6ELqMyCs3QrFHy-j-oozYfrmfYwMxmnvHjtB3hSN_FcTZRPWjfpYDHZkyK", "className": "iair-float-item advisor", "target": "_blank", "rel": "noopener noreferrer"} ,
h("span",{"className": "iair-float-icon"} ,
h("i",{"className": "bi bi-headset"})),
h("span",{"className": "iair-float-text"} ,
"\n                Talk To Advisor\n            ")),
h("a",{"href": "/Registration/Student", "className": "iair-float-item enroll", "target": "_blank", "rel": "noopener noreferrer"} ,
h("span",{"className": "iair-float-icon"} ,
h("i",{"className": "bi bi-pencil-square"})),
h("span",{"className": "iair-float-text"} ,
"\n                Enroll Now\n            ")),
h("button",{"type": "button", "id": "iairBackToTop", "className": "iair-float-top", "aria-label": "Go to bottom"} ,
h("i",{"className": "bi bi-arrow-down"})))}
  </>;
}
