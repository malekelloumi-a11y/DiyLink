'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

export function UserMenu({
  initials,
  name,
  triggerClassName,
  triggerStyle,
  avatarClassName = 'av',
  items,
}: {
  initials: string;
  name: string;
  triggerClassName: string;
  triggerStyle?: React.CSSProperties;
  avatarClassName?: string;
  items: { label: string; onClick: () => void; icon?: string }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className={triggerClassName}
        style={triggerStyle}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={avatarClassName}>{initials}</span>
        {name}
        <Icon name="down" className="i" />
      </button>
      {open && (
        <div className="dropdownPanel">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              className="dropdownItem"
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
            >
              {item.icon && <Icon name={item.icon} />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
