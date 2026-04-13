import { NavLink } from 'react-router-dom';
import { Database, Activity, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  {
    label: 'Golden Records',
    to: '/golden-records',
    icon: Star,
    description: 'View master golden records',
  },
  {
    label: 'Processing Runs',
    to: '/processing-runs',
    icon: Activity,
    description: 'Micro-batch run history',
  },
];

export function Sidebar() {
  return (
    <aside className="w-64 min-h-screen border-r bg-muted/30 flex flex-col">
      {/* Logo / Brand */}
      <div className="px-6 py-5 border-b">
        <div className="flex items-center gap-2">
          <Database className="h-6 w-6 text-primary" />
          <div>
            <p className="font-semibold text-sm leading-tight">MDM Downstream</p>
            <p className="text-xs text-muted-foreground">Golden Records Viewer</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ label, to, icon: Icon, description }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors group',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium leading-tight">{label}</p>
              <p className="text-xs opacity-70 leading-tight">{description}</p>
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t">
        <p className="text-xs text-muted-foreground">Read-only view</p>
        <p className="text-xs text-muted-foreground">Source: mdm_gold DB</p>
      </div>
    </aside>
  );
}
