import { useId, useRef, useState } from 'react';

/**
 * Accessible tabs (WAI-ARIA pattern): role=tablist/tab/tabpanel, Left/Right/Home/End keys.
 * tabs = [{ id, label, badge?, content }]. Works controlled (value + onChange) or uncontrolled.
 */
export default function Tabs({ tabs, value, onChange, label = 'Sections' }) {
  const [internal, setInternal] = useState(tabs[0].id);
  const active = value ?? internal;
  const baseId = useId();
  const refs = useRef({});

  const select = (id) => {
    setInternal(id);
    onChange?.(id);
  };

  const onKeyDown = (event, index) => {
    const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = (keys[event.key] + tabs.length) % tabs.length;
    select(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  };

  const current = tabs.find((t) => t.id === active) || tabs[0];

  return (
    <div className="tabs">
      <div className="tab-list" role="tablist" aria-label={label}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => { refs.current[tab.id] = node; }}
            role="tab"
            type="button"
            id={`${baseId}-tab-${tab.id}`}
            aria-selected={tab.id === current.id}
            aria-controls={`${baseId}-panel-${tab.id}`}
            tabIndex={tab.id === current.id ? 0 : -1} // roving tabindex: one tab stop for the whole list
            className={`tab ${tab.id === current.id ? 'active' : ''}`}
            onClick={() => select(tab.id)}
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            {tab.label}
            {tab.badge !== undefined && <span className="tab-badge">{tab.badge}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-panel-${current.id}`} aria-labelledby={`${baseId}-tab-${current.id}`} className="tab-panel">
        {current.content}
      </div>
    </div>
  );
}
