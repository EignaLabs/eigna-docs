/**
 * The assistant's own mark: one four-pointed star. It shows what the assistant is doing: it glints now and then at
 * rest, turns and lights up while it thinks, and holds steady while it answers.
 */
export function Spark({ className = "" }: { className?: string }) {
  return (
    <svg className={`spark ${className}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3.5c.6 4.9 3.6 7.9 8.5 8.5-4.9.6-7.9 3.6-8.5 8.5-.6-4.9-3.6-7.9-8.5-8.5 4.9-.6 7.9-3.6 8.5-8.5Z" />
    </svg>
  );
}
