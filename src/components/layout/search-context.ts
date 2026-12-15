import { createContext, useContext } from "react";

export const SearchContext = createContext<() => void>(() => {});
/** Opens the search from anywhere on the page. */
export const useOpenSearch = () => useContext(SearchContext);

/**
 * A search field on the page itself, such as the one on the start page. While it is in view the shortcut types into
 * it instead of opening the dialog. It answers whether it took the focus.
 */
let inline: (() => boolean) | null = null;
export function registerInlineSearch(focus: () => boolean): () => void {
  inline = focus;
  return () => {
    if (inline === focus) inline = null;
  };
}
export const focusInlineSearch = (): boolean => inline?.() ?? false;
