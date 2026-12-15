/** Infinite horizontal ticker. Duplicate copy is hidden from assistive tech. */
export default function Marquee({ items, className = "", itemClassName = "" }) {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className={`flex items-center whitespace-nowrap ${itemClassName}`}>
          {item}
          <span className="mx-8 inline-block size-1.5 rotate-45 bg-mint" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] ${className}`}>
      <div className="flex animate-marquee motion-reduce:animate-none">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
