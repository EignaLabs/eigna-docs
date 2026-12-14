import { createContext, useContext } from "react";

export const SearchContext = createContext<() => void>(() => {});
/** Opens the search from anywhere on the page. */
export const useOpenSearch = () => useContext(SearchContext);
