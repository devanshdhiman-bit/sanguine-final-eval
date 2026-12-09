import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useOnClickOutside } from '../hooks/useOnClickOutside';

/**
 * Menu button + popup list. items = [{ key, label, onSelect, active?, danger? }]
 * Keyboard: Enter/Space/ArrowDown opens, arrows move, Escape closes and returns focus.
 */
export default function Dropdown({ label, items, align = 'left', className = '', buttonClassName = 'btn btn-ghost btn-sm' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();

  const close = useCallback(() => setOpen(false), []);
  useOnClickOutside(wrapRef, close);

  useEffect(() => {
    if (open) menuRef.current?.querySelector('[role^="menuitem"]')?.focus();
  }, [open]);

  const onMenuKeyDown = (event) => {
    const nodes = [...menuRef.current.querySelectorAll('[role^="menuitem"]')];
    const index = nodes.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') { event.preventDefault(); nodes[(index + 1) % nodes.length].focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); nodes[(index - 1 + nodes.length) % nodes.length].focus(); }
    if (event.key === 'Escape') { event.preventDefault(); close(); buttonRef.current.focus(); }
    if (event.key === 'Tab') close();
  };

  return (
    <div className={`dropdown ${className}`} ref={wrapRef}>
      <button
        type="button"
        ref={buttonRef}
        className={buttonClassName}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div id={menuId} role="menu" ref={menuRef} className={`dropdown-menu align-${align}`} onKeyDown={onMenuKeyDown}>
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role={item.active === undefined ? 'menuitem' : 'menuitemradio'}
              aria-checked={item.active === undefined ? undefined : item.active}
              className={`dropdown-item ${item.active ? 'active' : ''} ${item.danger ? 'danger' : ''}`}
              onClick={() => { close(); buttonRef.current.focus(); item.onSelect(); }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
