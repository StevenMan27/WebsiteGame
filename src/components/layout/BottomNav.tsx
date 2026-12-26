import { NavLink } from 'react-router-dom';
import { Archive, LayoutGrid, Medal, Table, User } from 'lucide-react';

const ITEMS = [
  { to: '/', label: 'Meja', Icon: Table, end: true },
  { to: '/arsip', label: 'Arsip', Icon: Archive, end: false },
  { to: '/koleksi', label: 'Koleksi', Icon: LayoutGrid, end: false },
  { to: '/papan', label: 'Papan', Icon: Medal, end: false },
  { to: '/kamu', label: 'Kamu', Icon: User, end: false },
] as const;

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigasi bawah">
      {ITEMS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? 'bottom-nav-item is-active' : 'bottom-nav-item')}
        >
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
