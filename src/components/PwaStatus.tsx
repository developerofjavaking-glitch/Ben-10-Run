import { Download, RefreshCw, Share, WifiOff, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useAccessibleModal } from './useAccessibleModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const iosModalRef = useRef<HTMLDivElement | null>(null);
  const closeIOSGuide = useCallback(() => setShowIOSGuide(false), []);
  useAccessibleModal(showIOSGuide, iosModalRef, closeIOSGuide);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        data-no-swipe
        onClick={() => void install()}
        aria-label="Install Ben 10 Run app"
        className={
          compact
            ? 'inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-[#11281b]/95 hover:bg-[#183b27] active:scale-95 border border-[#39e600]/65 text-[#84ff4d] font-display text-xs font-bold transition-transform cursor-pointer'
            : 'w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#132c1d] hover:bg-[#193b27] active:scale-[0.98] border border-[#39e600]/70 text-[#84ff4d] font-display text-sm font-bold transition-transform cursor-pointer'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-no-swipe
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install on iPhone or iPad"
          className={
            compact
              ? 'inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-2.5 rounded-xl bg-[#09121b]/92 hover:bg-[#132230] active:scale-95 border border-white/15 text-[#84ff4d] font-display text-xs font-bold transition-transform cursor-pointer'
              : 'w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#081018] hover:bg-[#132230] border border-white/15 text-slate-100 font-display text-sm font-bold cursor-pointer'
          }
        >
          <Share className="w-4 h-4 shrink-0 text-[#84ff4d]" />
          <span className={compact ? 'hidden sm:inline' : ''}>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            onClick={closeIOSGuide}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          >
            <div
              ref={iosModalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              data-no-swipe
              className="w-full max-w-sm rounded-2xl bg-[#0a131c] border border-white/15 p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id="ios-install-title" className="font-display text-lg font-bold text-white">
                  Install Ben 10 Run on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-[#132230] border border-white/12 text-slate-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                1. Tap the <strong className="text-white">Share</strong> icon in Safari&apos;s toolbar.
                <br />
                2. Scroll down and tap <strong className="text-[#84ff4d]">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[44px] rounded-xl bg-[#39e600] text-[#07110a] font-display font-bold text-sm cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator({ inline = false }: { inline?: boolean }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        inline
          ? 'pointer-events-none inline-flex items-center gap-2 rounded-xl bg-[#1f1708]/95 border border-amber-400/65 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg max-w-full'
          : 'fixed top-3 left-1/2 -translate-x-1/2 z-40 pointer-events-none inline-flex items-center gap-2 rounded-xl bg-[#1f1708]/95 border border-amber-400/65 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg'
      }
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span className="truncate">Offline Mode — Playing from cache</span>
    </div>
  );
}

export function PWAUpdateToast() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    if (!offlineReady) return;
    const id = window.setTimeout(() => setOfflineReady(false), 4000);
    return () => window.clearTimeout(id);
  }, [offlineReady, setOfflineReady]);

  if (!needRefresh && !offlineReady) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-no-swipe
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-xl bg-[#0a131c]/96 border border-[#39e600]/65 px-3.5 py-2.5 text-xs text-slate-100 shadow-2xl"
    >
      <RefreshCw className={`w-4 h-4 text-[#84ff4d] shrink-0 ${needRefresh ? 'animate-spin' : ''}`} />
      <span>{needRefresh ? 'New update ready' : 'Ready for offline play'}</span>
      {needRefresh && (
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#39e600] text-[#07110a] font-display font-bold cursor-pointer"
        >
          Reload
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          setNeedRefresh(false);
          setOfflineReady(false);
        }}
        aria-label="Dismiss notification"
        className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-slate-400 hover:text-white cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
