import { createContext, useContext } from "react";

/** Opens the assistant from anywhere: on its own, or with a question already asked. */
export interface AssistantHandle {
  isOpen: boolean;
  open: (question?: string) => void;
  close: () => void;
}

export const AssistantContext = createContext<AssistantHandle>({ isOpen: false, open: () => {}, close: () => {} });
export const useAssistant = () => useContext(AssistantContext);
