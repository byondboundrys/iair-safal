import SiteLink from "./SiteLink";
import { createElement, type ReactNode, type ReactElement } from 'react';
/** Generated page markup uses React elements, not injected HTML or legacy scripts. */
export function h(tag: string, props: Record<string, unknown>, ...children: ReactNode[]): ReactElement {
  return tag === "a" ? createElement(SiteLink, props as import("react").AnchorHTMLAttributes<HTMLAnchorElement>, ...children) : createElement(tag, props, ...children);
}
