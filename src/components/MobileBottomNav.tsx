import { CalendarDays, Gamepad2, Home, LayoutGrid, User } from 'lucide-react';
import type { StoreNavTab } from '../data/storeCatalog';

interface MobileBottomNavProps {
  activeTab: StoreNavTab;
  onSelectTab: (tab: StoreNavTab) => void;
}

const ITEMS: Array<{ id: StoreNavTab; label: string; Icon: typeof Home }> = [
  { id: 'Home', label: 'Home', Icon: Home },
  { id: 'Games', label: 'Games', Icon: Gamepad2 },
  { id: 'Apps', label: 'Apps', Icon: LayoutGrid },
  { id: 'Calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'Profile', label: 'Profile', Icon: User },
];

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#080B18]/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 h-16">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isActive ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
