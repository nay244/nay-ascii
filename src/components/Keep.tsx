// Text in which a word such as "Hyper-V" stays whole at the end of a line, where it would otherwise break at its hyphen.
export function Keep({ children }: { children: string }) {
  return children.split(/(\w+-\w\b)/).map((part, i) => (i % 2 ? <span key={i} className="keep">{part}</span> : part));
}
