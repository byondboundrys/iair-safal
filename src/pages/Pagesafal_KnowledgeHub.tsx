import { useEffect, useRef } from "react";
import routeCss0 from "../styles/Pagesafal_KnowledgeHub.css?inline";
import { useRouteStyles } from "../components/useRouteStyles";
import { h } from "../components/element";


export default function Pagesafal_KnowledgeHub() {
  useRouteStyles([routeCss0]);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll<HTMLElement>(".featured-news"));
    const dots = Array.from(slider.querySelectorAll<HTMLElement>(".slider-dots span"));
    if (!slides.length) return;
    let current = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const show = (index: number) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", String(!active));
        slide.querySelectorAll<HTMLAnchorElement>("a").forEach(link => {
          link.tabIndex = active ? 0 : -1;
        });
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
      });
    };
    const stop = () => { if (timer) clearInterval(timer); timer = undefined; };
    const start = () => {
      stop();
      if (!document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        timer = setInterval(() => show(current + 1), 5000);
      }
    };
    const next = () => { show(current + 1); start(); };
    const prev = () => { show(current - 1); start(); };
    const nextButton = slider.querySelector<HTMLButtonElement>(".slider-next");
    const prevButton = slider.querySelector<HTMLButtonElement>(".slider-prev");
    nextButton?.addEventListener("click", next);
    prevButton?.addEventListener("click", prev);
    const dotHandlers = dots.map((dot, index) => {
      const onClick = () => { show(index); start(); };
      dot.addEventListener("click", onClick);
      return onClick;
    });
    const onEnter = () => stop();
    const onLeave = () => start();
    const onVisibility = () => document.hidden ? stop() : start();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") { event.preventDefault(); next(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); prev(); }
    };
    slider.addEventListener("mouseenter", onEnter);
    slider.addEventListener("mouseleave", onLeave);
    slider.addEventListener("focusin", onEnter);
    slider.addEventListener("focusout", onLeave);
    slider.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibility);
    show(0);
    start();
    return () => {
      stop();
      nextButton?.removeEventListener("click", next);
      prevButton?.removeEventListener("click", prev);
      dots.forEach((dot, i) => dot.removeEventListener("click", dotHandlers[i]));
      slider.removeEventListener("mouseenter", onEnter);
      slider.removeEventListener("mouseleave", onLeave);
      slider.removeEventListener("focusin", onEnter);
      slider.removeEventListener("focusout", onLeave);
      slider.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <>
{h("section",{"className": "hero-section", "style": {"backgroundImage": "url(\"/SAFAL/img/knowledge-hub-img.webp\")", "backgroundRepeat": "no-repeat", "backgroundSize": "cover", "backgroundPosition": "100%"}} ,
h("div",{"className": "hero-bg-grid"}),
h("div",{"className": "hero-overlay"}),
h("div",{"className": "container-fluid px-4 px-lg-5"} ,
h("div",{"className": "row align-items-center hero-row"} ,
h("div",{"className": "col-lg-6 hero-left"} ,
h("span",{"className": "eyebrow-badge", "style": {"color": "black"}} ,
h("i",{"className": "bi bi-stars me-1"}),
"Articles & News "),
h("h1",{"className": "hero-heading"} ,
h("span",{"className": "text-blue"} ,
"Knowledge Hub ")),
h("p",{"className": "hero-subtitle", "style": {"color": "black"}} ,
"\r\n                    Insights, ideas and innovations shaping the future of AI and beyond.\r\n                ")),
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
{h("div",{"className": "digital-media-section1"} ,
h("section",{"className": "digital-media-section"} ,
h("div",{"className": "digital-media-container"} ,
h("div",{"className": "digital-media-main"} ,
h("div",{"className": "digital-section-header"} ,
h("h2",{} ,
"Latest in ",
h("span",{} ,
"Article")),
h("a",{"href": "#", "className": "view-all-news", "style": {"opacity": "0"}} ,
"\r\n                        View All News\r\n                        ",
h("i",{"className": "fa-solid fa-arrow-right"}))),
h("div",{"className": "digital-news-grid"} ,
h("div",{"className": "featured-news-slider", "ref": sliderRef, "tabIndex": 0, "aria-label": "Featured articles carousel", "role": "region"} ,
h("article",{"className": "featured-news active"} ,
h("a",{"href": "https://www.linkedin.com/pulse/inside-ai-transformation-what-means-bqrlf", "target": "_blank", "rel": "noopener noreferrer"} ,
h("img",{"src": "/SAFAL/img/new-article-post.webp", "alt": "AI India", "style": {"width": "100%"}, "loading": "lazy"}))),
h("article",{"className": "featured-news"} ,
h("a",{"href": "https://www.linkedin.com/pulse/beyond-ai-tools-india-must-teach-strategic-aashish-mittal-rsrzf", "target": "_blank", "rel": "noopener noreferrer"} ,
h("img",{"src": "/SAFAL/img/article-1-cover.webp", "alt": "AI India", "style": {"width": "100%"}, "loading": "lazy"}))),
h("article",{"className": "featured-news"} ,
h("a",{"href": "https://www.linkedin.com/pulse/ai-literacy-why-every-student-must-learn-think-depend-aashish-mittal-s4uwf", "target": "_blank", "rel": "noopener noreferrer"} ,
h("img",{"src": "/SAFAL/img/article-2-slide.webp", "alt": "AI Education", "style": {"width": "100%"}, "loading": "lazy"}))),
h("article",{"className": "featured-news"} ,
h("a",{"href": "https://www.linkedin.com/pulse/from-ai-policy-practice-practical-roadmap-government-schools-mittal-rgwyf", "target": "_blank", "rel": "noopener noreferrer"} ,
h("img",{"src": "/SAFAL/img/article-3%20%283%29.webp", "alt": "AI Research", "style": {"width": "100%"}, "loading": "lazy"}))),
h("button",{"className": "slider-arrow slider-prev", "type": "button", "aria-label": "Previous article"} ,
h("i",{"className": "fa-solid fa-chevron-left"})),
h("button",{"className": "slider-arrow slider-next", "type": "button", "aria-label": "Next article"} ,
h("i",{"className": "fa-solid fa-chevron-right"})),
h("div",{"className": "slider-dots", "aria-label": "Carousel slide indicator"} ,
h("span",{"className": "active"}),
h("span",{}),
h("span",{}),
h("span",{}))),
h("div",{"className": "digital-news-list"} ,
h("marquee",{"direction": "up", "scrollamount": "2"} ,
h("a",{"href": "/safal/InsidetheAITransformation"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/article-1%20%282%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            Inside the AI Transformation: What It Means for the Next Generation of Healthcare Professionals\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Dr. Vishal Gandhi"),
h("span",{} ,
" Founder & CEO, BIORx Venture Advisors Pvt. Ltd. | Chief Investment Officer.....\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/BeyondAIToolsArticle"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/ashish-sir%20%281%29%20%281%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            Beyond AI Tools: India Must Teach Strategic Intelligence\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Mr. Ashish Kumar Mittal "),
h("span",{} ,
" Director, IAiR\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/AILiteracy"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/arika-mam%20%281%29%20%281%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            AI Literacy: Why Every Student Must Learn to Think With AI, Not Depend on It\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Ms. Arika Mathur"),
h("span",{} ,
" Director, Academics & Operations, IAiR\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/InsidetheAITransformation"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/article-1%20%282%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            Inside the AI Transformation: What It Means for the Next Generation of Healthcare Professionals\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Dr. Vishal Gandhi"),
h("span",{} ,
" Founder & CEO, BIORx Venture Advisors Pvt. Ltd. | Chief Investment Officer.....\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/BeyondAIToolsArticle"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/ashish-sir%20%281%29%20%281%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            Beyond AI Tools: India Must Teach Strategic Intelligence\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Mr. Ashish Kumar Mittal "),
h("span",{} ,
" Director, IAiR\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/AILiteracy"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/arika-mam%20%281%29%20%281%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            AI Literacy: Why Every Student Must Learn to Think With AI, Not Depend on It\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Ms. Arika Mathur"),
h("span",{} ,
" Director, Academics & Operations, IAiR\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/InsidetheAITransformation"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/article-1%20%282%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            Inside the AI Transformation: What It Means for the Next Generation of Healthcare Professionals\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Dr. Vishal Gandhi"),
h("span",{} ,
" Founder & CEO, BIORx Venture Advisors Pvt. Ltd. | Chief Investment Officer.....\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/BeyondAIToolsArticle"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/ashish-sir%20%281%29%20%281%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            Beyond AI Tools: India Must Teach Strategic Intelligence\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Mr. Ashish Kumar Mittal "),
h("span",{} ,
" Director, IAiR\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))),
h("a",{"href": "/safal/AILiteracy"} ,
h("article",{"className": "digital-news-item"} ,
h("div",{"className": "news-thumb"} ,
h("img",{"src": "/SAFAL/img/arika-mam%20%281%29%20%281%29.png", "alt": "Author", "loading": "lazy"})),
h("div",{"className": "news-info"} ,
h("span",{"className": "news-category"} ,
"ARTICLE"),
h("h4",{} ,
"\r\n                                            AI Literacy: Why Every Student Must Learn to Think With AI, Not Depend on It\r\n                                        "),
h("div",{"className": "article-meta"} ,
h("div",{"className": "article-author"} ,
h("strong",{} ,
"Ms. Arika Mathur"),
h("span",{} ,
" Director, Academics & Operations, IAiR\r\n                                            ")),
h("div",{"className": "article-date"} ,
h("span",{"className": "news-category", "style": {"width": "80px"}} ,
"Read More")))))))))))),
h("div",{"className": "news-section"} ,
h("h2",{"className": "news-heading"} ,
"\r\n            IAiR ",
h("span",{} ,
"In News")),
h("div",{"className": "news-card"} ,
h("div",{"className": "news-logo"} ,
h("img",{"src": "/SAFAL/img/z-news%20%281%29.svg", "alt": "Zee News", "loading": "lazy"})),
h("div",{"className": "news-content"} ,
h("div",{"className": "news-meta"} ,
h("span",{} ,
"Aug 19, 2026")),
h("h3",{} ,
"\r\n                    From AI Policy to Classroom: Real Challenge is Implementation\r\n                "),
h("p",{} ,
"\r\n                    AI literacy will not be universal by just incorporating AI into\r\n                    the curriculum. It will be universal by building the capacity\r\n                    of those delivering that curriculum.\r\n                "),
h("div",{"className": "news-bottom"} ,
h("a",{"href": "https://zeenews.india.com/consumer-connect/from-ai-policy-to-classroom-real-challenge-is-implementation-3067258.html", "className": "read-more-btn", "target": "_blank", "rel": "noopener noreferrer"} ,
"\r\n                        READ MORE\r\n                        ",
h("span",{"className": "arrow"} ,
"→"))))),
h("div",{"className": "news-card"} ,
h("div",{"className": "news-logo"} ,
h("img",{"src": "/SAFAL/img/dainik-jagaran%20%281%29.png", "alt": "Dainik Jagran", "loading": "lazy"})),
h("div",{"className": "news-content"} ,
h("div",{"className": "news-meta"} ,
h("span",{} ,
"Aug 20, 2026")),
h("h3",{} ,
"\r\n                    एआई नीति से कक्षा तक: असली चुनौती अब अमल की है\r\n                "),
h("p",{} ,
"\r\n                    भारत ने शिक्षा के लिए एआई नीति के निर्माण में महत्वपूर्ण कदम\r\n                    उठाए हैं। लेकिन वास्तविक परिवर्तन कक्षा में होना है...\r\n                "),
h("div",{"className": "news-bottom"} ,
h("a",{"href": "https://www.dainikjagranmpcg.com/national-international/from-ai-policy-to-the-classroom-the-real-challenge-now/article-61857", "className": "read-more-btn", "target": "_blank", "rel": "noopener noreferrer"} ,
"\r\n                        READ MORE\r\n                        ",
h("span",{"className": "arrow"} ,
"→")))))))}
{h("section",{"className": "iair-future-section"} ,
h("div",{"className": "iair-future-container"} ,
h("div",{"className": "iair-future-left"} ,
h("div",{"className": "iair-future-icon"} ,
h("i",{"className": "fa-solid fa-users"})),
h("div",{"className": "iair-future-content"} ,
h("h2",{} ,
"\r\n                    Knowledge shared is knowledge ",
h("br",{}),
h("span",{} ,
"\r\n                        multiplied.\r\n                        Together,\r\n                    "),
" let’s build an intelligent future.\r\n                "))),
h("div",{"className": "iair-future-buttons"} ,
h("a",{"href": "/safal/ExploreAiCourses", "className": "iair-future-btn primary-btn"} ,
"\r\n                Explore Programs\r\n            "),
h("a",{"href": "/safal/Contact", "className": "iair-future-btn outline-btn"} ,
"\r\n                Contact Us\r\n            "))))}
  </>;
}
