/**
 * Recreates the site's number-slot roll counter (react-slot-counter, module 7283).
 *
 * Reconstructed from compiled output:
 *   <span class="index-module_slot_wrap__ZT-DX">
 *     <span class="index-module_slot__DpPgW text-giant" style="display:inline-block">   <- clipped viewport
 *       <span class="index-module_numbers__sqlqm slot-counter-item-numbers"
 *             style="transition:none; transform:translateY(0px)">                       <- the rolling column
 *         <span class="index-module_num__j6XH3 text-giant slot-counter-item-number">0</span>
 *       </span>
 *     </span>
 *   </span>
 *
 * The library swaps the column to `transition: transform {duration}s ease-in-out` and
 * translates it to the digit's row, which produces the roll. Digits before/after it
 * exist as sibling rows (that is what `top_dummy_list` / `useMonospaceWidth` build).
 */
export default function SlotCounter({ value, charClassName = '', duration = 1, className = '', style }) {
  const chars = String(value).split('');
  return (
    <span className={`index-module_slot_wrap__ZT-DX slot-counter ${className}`} style={style}>
      {chars.map((ch, i) => (
        <Slot key={i} char={ch} charClassName={charClassName} duration={duration} />
      ))}
    </span>
  );
}

const ROW = { display: 'block', height: '1em', lineHeight: 1 };

function Slot({ char, charClassName, duration }) {
  const isDigit = /\d/.test(char);
  const index = isDigit ? Number(char) : 0;

  if (!isDigit) {
    return (
      <span
        className={`index-module_slot__DpPgW ${charClassName}`}
        style={{ display: 'inline-block', height: '1em', lineHeight: 1 }}
      >
        <span className="index-module_numbers__sqlqm" style={ROW}>
          <span className={`index-module_num__j6XH3 ${charClassName}`} style={ROW}>
            {char}
          </span>
        </span>
      </span>
    );
  }

  return (
    <span
      className={`index-module_slot__DpPgW ${charClassName} slot-counter-item`}
      style={{ display: 'inline-block', height: '1em', lineHeight: 1 }}
    >
      <span
        className="index-module_numbers__sqlqm slot-counter-item-numbers"
        style={{
          ...ROW,
          transition: `transform ${duration}s cubic-bezier(0.65, 0, 0.35, 1)`,
          transform: `translateY(-${index * 10}%)`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span
            key={n}
            className={`index-module_num__j6XH3 ${charClassName} slot-counter-item-number`}
            aria-hidden="true"
            style={ROW}
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}
