'use client';

import { ArrowIcon, CheckIcon } from '@/components/ee/primitives';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useId, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { track } from '@/lib/analytics/track';
import type { NewsletterCopy } from '@/services/content';
import {
  createNewsletterSchema,
  type NewsletterInput,
  type NewsletterPlacement,
  type NewsletterResponse,
} from './schema';

const ENDPOINT = '/api/newsletter';

type Status = { kind: 'idle' } | { kind: 'sent'; confirm: boolean } | { kind: 'error'; message: string };

/**
 * Newsletter sign-up. Posts to /api/newsletter, which subscribes the address in Beehiiv, and
 * shows success only when Beehiiv has accepted it.
 */
export function NewsletterForm({
  copy,
  placement,
  defaultEmail = '',
}: {
  copy: NewsletterCopy;
  placement: NewsletterPlacement;
  defaultEmail?: string;
}) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const schema = useMemo(() => createNewsletterSchema(copy.invalidEmailMessage), [copy.invalidEmailMessage]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({ resolver: standardSchemaResolver(schema), defaultValues: { email: defaultEmail } });
  const inFlight = useRef(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const onValid = async (values: NewsletterInput) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus({ kind: 'idle' });

    const honeypot = (document.getElementById(`${inputId}-website`) as HTMLInputElement | null)?.value ?? '';
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, placement, website: honeypot }),
      });
      const data = (await response.json().catch(() => null)) as NewsletterResponse | null;
      if (response.ok && data?.ok) {
        track('newsletter_signup', { placement });
        setStatus({ kind: 'sent', confirm: Boolean(data.confirm) });
        return;
      }
      const error = data && !data.ok ? data.error : 'failed';
      setStatus({
        kind: 'error',
        message:
          error === 'unavailable'
            ? copy.unavailableMessage
            : error === 'invalid'
              ? copy.invalidEmailMessage
              : error === 'rate_limited'
                ? 'Too many attempts in a short time. Please wait a few minutes and try again.'
                : copy.errorMessage,
      });
    } catch {
      setStatus({ kind: 'error', message: copy.errorMessage });
    } finally {
      inFlight.current = false;
    }
  };

  const emailError = errors.email?.message;
  const serverError = status.kind === 'error' ? status.message : undefined;

  if (status.kind === 'sent') {
    return (
      <p className="nl__done" role="status">
        <CheckIcon size={16} />
        {status.confirm ? copy.confirmMessage : copy.successMessage}
      </p>
    );
  }

  return (
    <form className="nl" noValidate onSubmit={(event) => void handleSubmit(onValid)(event)}>
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="nl__field">
        <input
          id={inputId}
          className="nl__input"
          maxLength={256}
          placeholder={copy.placeholder}
          type="email"
          autoComplete="email"
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? errorId : undefined}
          {...register('email')}
        />
        <button type="submit" className="nl__submit" disabled={isSubmitting}>
          {copy.submitLabel}
          <ArrowIcon />
        </button>
      </div>
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill every field. */}
      <div className="fm-hp" aria-hidden="true">
        <label htmlFor={`${inputId}-website`}>Website</label>
        <input id={`${inputId}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {emailError ? (
        <p id={errorId} role="alert" className="nl__error">
          {emailError}
        </p>
      ) : null}
      {serverError ? (
        <p role="alert" className="nl__error">
          {serverError}
        </p>
      ) : null}
    </form>
  );
}
