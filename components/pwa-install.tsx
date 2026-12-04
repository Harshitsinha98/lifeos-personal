'use client';

import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export function PwaInstall() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    setIos(/iphone|ipad|ipod/.test(ua));
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone));
    const handler = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => setInstalled(true));
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (installed || (!ios && !promptEvent)) return null;

  async function install() {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
      setPromptEvent(null);
    } else {
      setShowHelp((value) => !value);
    }
  }

  return (
    <div className="relative">
      <button type="button" onClick={install} className="btn btn-secondary !px-3 !py-2 text-xs"><Download size={14}/> Install</button>
      {showHelp && <div className="absolute right-0 top-12 z-50 w-[min(300px,85vw)] rounded-2xl border border-[var(--line)] bg-white p-4 shadow-xl"><div className="flex items-center justify-between"><p className="text-sm font-extrabold">Add LifeOS to iPhone</p><button onClick={() => setShowHelp(false)} aria-label="Close install help"><X size={16}/></button></div><p className="mt-2 text-xs leading-5 text-[var(--muted)]">In Safari, tap the Share icon, then choose “Add to Home Screen” and confirm.</p><div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#f2f6f0] px-3 py-2 text-xs font-bold text-[var(--green)]"><Share size={14}/> Share → Add to Home Screen</div></div>}
    </div>
  );
}
