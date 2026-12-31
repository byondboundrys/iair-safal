import { useEffect, useState } from "react";
import { h } from "../components/element";

/** Near the top the button points down (jump to the end); once the visitor
 *  has scrolled it points up (back to the top). */
function useScrollDirection() {
  const [goUp, setGoUp] = useState(false);
  useEffect(() => {
    const update = () => setGoUp(window.scrollY > 200);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return goUp;
}

export default function FloatingActions() {
  const goUp = useScrollDirection();
  const scrollPage = () => window.scrollTo({ top: goUp ? 0 : document.documentElement.scrollHeight, behavior: "smooth" });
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
h("button",{"type": "button", "id": "iairBackToTop", "className": "iair-float-top", "aria-label": goUp ? "Back to top" : "Go to bottom", "title": goUp ? "Back to top" : "Go to bottom", "onClick": scrollPage} ,
h("i",{"className": goUp ? "bi bi-arrow-up" : "bi bi-arrow-down", "aria-hidden": "true"})))}
  </>;
}
