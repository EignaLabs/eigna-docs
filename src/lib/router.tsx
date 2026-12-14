import {
  type AnchorHTMLAttributes,
  createContext,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { normalizePathname } from "@/lib/routes";

interface Route {
  pathname: string;
  /** True while the next page is still on its way. */
  pending: boolean;
  navigate: (href: string) => void;
}

const RouteContext = createContext<Route>({ pathname: "/", pending: false, navigate: () => {} });

export const useRoute = () => useContext(RouteContext);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scrolls to a place on the page, opens it if it is folded, and returns whether it exists. */
export function scrollToId(id: string, smooth = true): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto", block: "start" });
  return true;
}

/** Links inside the docs turn the page without a reload. Files and other sites are left to the browser. */
const isPage = (href: string) => href.startsWith("/") && !href.startsWith("/contracts/") && !/\.\w{2,5}$/.test(href);

export function RouterProvider({ initial, children }: { initial: string; children: ReactNode }) {
  const [pathname, setPathname] = useState(() => normalizePathname(initial));
  const [pending, startTransition] = useTransition();
  const hash = useRef<string | null>(null);
  const turned = useRef(false);

  const open = useCallback((next: string, nextHash: string | null) => {
    hash.current = nextHash;
    turned.current = true;
    startTransition(() => setPathname(next));
  }, []);

  useEffect(() => {
    const onPopState = () => {
      turned.current = false;
      startTransition(() => setPathname(normalizePathname(window.location.pathname)));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // After a page turn: to the place the link named, or to the top, with the focus on the new page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the new page is the reason to run
  useEffect(() => {
    if (!turned.current) {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) requestAnimationFrame(() => scrollToId(id, false));
      return;
    }
    turned.current = false;
    const id = hash.current;
    if (id) requestAnimationFrame(() => scrollToId(id, false));
    else window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [pathname]);

  const navigate = useCallback(
    (href: string) => {
      const [rawPath, rawHash] = href.split("#");
      const next = normalizePathname(rawPath || pathname);
      const url = rawHash ? `${next}#${rawHash}` : next;
      if (window.location.pathname + window.location.hash !== url) window.history.pushState(null, "", url);
      if (next === pathname) {
        if (!rawHash || !scrollToId(rawHash)) window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      open(next, rawHash ?? null);
    },
    [open, pathname],
  );

  const value = useMemo(() => ({ pathname, pending, navigate }), [pathname, pending, navigate]);
  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

/** Every link of the docs. It stays a real link: a new tab, a copied address and no JavaScript all work. */
export function Link({ href, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRoute();
  const outside = href.startsWith("http");
  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const own = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (event.defaultPrevented || own || rest.target || !(isPage(href) || href.startsWith("#"))) return;
    event.preventDefault();
    navigate(href);
  };
  return (
    <a href={href} onClick={onLinkClick} {...(outside ? { target: "_blank", rel: "noopener" } : {})} {...rest}>
      {children}
    </a>
  );
}
