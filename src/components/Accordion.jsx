import { useId, useState } from 'react';

// Expand/collapse list. Only one item is open at a time. Reuses the original accordion CSS.
export default function Accordion({ items }) {
  const [openId, setOpenId] = useState(null);
  const baseId = useId();
  return (
    <div>
      {items.map((item, i) => {
        const open = openId === i;
        return (
          <div key={item.q} className={`accordion-item ${open ? 'open' : ''}`}>
            <h3 className="acc-heading">
              <button
                type="button"
                className="acc-trigger"
                id={`${baseId}-btn-${i}`}
                aria-expanded={open}
                aria-controls={`${baseId}-panel-${i}`}
                onClick={() => setOpenId(open ? null : i)}
              >
                {item.q}
                <span className="plus" aria-hidden="true">+</span>
              </button>
            </h3>
            <div className="acc-panel" id={`${baseId}-panel-${i}`} role="region" aria-labelledby={`${baseId}-btn-${i}`} hidden={!open}>
              <p>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
