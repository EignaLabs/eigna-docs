import { useAssistant } from "@/components/assistant/context";
import { Icon } from "@/components/icons/Icon";
import { CopyButton } from "@/components/ui/CopyButton";
import { pageAsMarkdown } from "@/lib/markdown";

/** Take the page along, or ask about it. */
export function PageActions() {
  const { open } = useAssistant();
  return (
    <div className="-ml-2.5 flex flex-wrap items-center gap-1" data-index="skip">
      <CopyButton label="Copy as Markdown" text={pageAsMarkdown} className="text-[14px]" />
      <button
        type="button"
        onClick={() => open()}
        className="inline-flex h-9 items-center gap-2 rounded-[10px] border-0 bg-transparent px-2.5 text-[14px] text-faint transition-colors duration-200 hover:bg-fill-2 hover:text-ink xl:hidden"
      >
        <Icon name="ask" size={16} />
        <span className="cap">Ask about it</span>
      </button>
    </div>
  );
}
