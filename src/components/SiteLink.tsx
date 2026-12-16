import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { canonicalPath } from "../pages/routePaths";

export default function SiteLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const navigate = useNavigate();
  const { href, onClick, ...rest } = props;
  let to: string | undefined;
  if (href && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) {
    const url = new URL(href.startsWith("/") ? href : "/" + href, window.location.origin);
    const path = canonicalPath(url.pathname);
    if (path) to = path + url.search + url.hash;
  }
  if (!to || rest.download !== undefined || (rest.target && rest.target !== "_self"))
    return <a {...props}/>;
  function click(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // Existing registration interaction may add a course query to the DOM href.
    const actual = new URL(event.currentTarget.href);
    const path = canonicalPath(actual.pathname);
    if (actual.origin !== window.location.origin || !path) { event.preventDefault(); window.location.assign(actual.href); return; }
    event.preventDefault();
    navigate(path + actual.search + actual.hash);
  }
  return <Link {...rest} to={to} onClick={click}/>;
}
