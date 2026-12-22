'use client';

import { X } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ICON_STROKE } from '@/components/ee/primitives';
import type { InviteNextSteps } from '@/features/invite/components/invite-form';
import type { InvitePageContent } from '@/services/content';

// The form (react-hook-form, zod) loads the first time the popup opens, not with every page.
const InviteForm = lazy(() =>
  import('@/features/invite/components/invite-form').then((m) => ({ default: m.InviteForm })),
);

const INVITE_PATH = '/invite';

/**
 * "Request an invite" as a popup. Every link to /invite opens it (a delegated click handler),
 * so the buttons keep their normal href: without JS, with a modified click (new tab) or on the
 * /invite page itself they still go to the full page. Built on the native <dialog>: focus is
 * trapped, Esc closes, and the page behind is inert. The form inside walks through four steps
 * with a progress bar.
 */
export function InviteModal({
  title,
  lead,
  form,
  contactEmail,
  accepting,
  next,
}: {
  title: string;
  lead: string;
  form: InvitePageContent['form'];
  contactEmail: string;
  accepting: boolean;
  next: InviteNextSteps;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [sent, setSent] = useState(false);
  // Bumped after a successful request so the next time the popup opens it is a fresh form.
  const [session, setSession] = useState(0);
  const onSent = useCallback(() => setSent(true), []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.closest('dialog') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== INVITE_PATH) return;
      if (window.location.pathname === INVITE_PATH) return;
      event.preventDefault();
      setSpeaking(url.searchParams.get('for') === 'speaking');
      setMounted(true);
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="iv-modal"
      aria-labelledby="iv-modal-title"
      data-lenis-prevent
      onClose={() => {
        if (sent) {
          setSent(false);
          setSession((n) => n + 1);
        }
      }}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <header className="iv-modal__head">
        <div>
          <h2 id="iv-modal-title" className="iv-modal__title">
            {speaking ? form.speaker.title : title}
          </h2>
          <p className="iv-modal__lead">{speaking ? form.speaker.lead : lead}</p>
        </div>
        <button type="button" className="iv-modal__close" onClick={close} aria-label="Close">
          <X size={18} aria-hidden="true" {...ICON_STROKE} />
        </button>
      </header>

      <div className="iv-modal__body">
        {mounted ? (
          <Suspense fallback={<p className="iv-modal__loading">Loading…</p>}>
            <InviteForm
              key={session}
              content={form}
              contactEmail={contactEmail}
              accepting={accepting}
              next={next}
              speaking={speaking}
              stepped
              labelledBy="iv-modal-title"
              onSent={onSent}
            />
          </Suspense>
        ) : null}
      </div>
    </dialog>
  );
}
