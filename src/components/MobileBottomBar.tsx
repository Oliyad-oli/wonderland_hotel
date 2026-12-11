import { CalendarCheck, Phone } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations.ts';

interface MobileBottomBarProps {
  t: TranslationDictionary;
  phone: string;
  onBookStay: () => void;
}

export function MobileBottomBar({ t, phone, onBookStay }: MobileBottomBarProps) {
  return (
    <div
      role="region"
      aria-label="Quick hotel actions"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-[#DFD2C0] px-3 py-1.5 shadow-[0_-4px_20px_rgba(36,23,20,0.08)]"
    >
      <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
        <a
          href={`tel:${phone.replace(/\s+/g, '')}`}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-3 bg-white border border-[#241714]/25 text-[#241714] text-xs font-semibold rounded-lg active:scale-[0.99] transition-transform"
        >
          <Phone className="w-4 h-4 text-[#9E3B24] shrink-0" aria-hidden="true" />
          <span className="truncate">{t.mobileBar.callFrontDesk}</span>
        </a>
        <button
          type="button"
          onClick={onBookStay}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-3 bg-[#9E3B24] hover:bg-[#822F1C] text-white text-xs font-semibold rounded-lg active:scale-[0.99] transition-transform"
        >
          <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.mobileBar.bookStay}</span>
        </button>
      </div>
    </div>
  );
}
