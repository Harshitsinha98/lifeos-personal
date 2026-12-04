'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Activity, BriefcaseBusiness, Dumbbell, House, LogOut, Utensils } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { PwaInstall } from '@/components/pwa-install';

const navItems = [
  { href: '/', label: 'Today', icon: House },
  { href: '/nutrition', label: 'Nutrition', icon: Utensils },
  { href: '/fitness', label: 'Fitness', icon: Dumbbell },
  { href: '/career', label: 'Career', icon: BriefcaseBusiness },
  { href: '/onboarding', label: 'Profile', icon: Activity },
];

export function AppShell({ children, name }: { children: ReactNode; name?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  async function signOut() {
    try { await createClient().auth.signOut(); router.push('/login'); router.refresh(); }
    catch (error) { console.error('Sign out failed:', error); }
  }
  return (
    <div className="app-frame">
      <header className="app-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="LifeOS home">
            <span className="brand-mark">L</span><span>LifeOS</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-[var(--muted)] sm:block">Your personal operating system</span>
            <Link href="/coach" className="hidden items-center gap-1 rounded-xl bg-[#edf5ec] px-3 py-2 text-xs font-bold text-[var(--green)] sm:inline-flex">LifeOS Coach</Link>
            <PwaInstall />
            <button onClick={signOut} className="grid h-9 w-9 place-items-center rounded-full bg-[#e3efdf] text-[var(--green)]" aria-label="Sign out" title={name || 'Your profile'}><LogOut size={16}/></button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <nav className="bottom-nav" aria-label="Main navigation">
        <div className="bottom-nav-inner">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`nav-link ${active ? 'active' : ''}`}>
                <Icon size={19} strokeWidth={active ? 2.5 : 2} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
