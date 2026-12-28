'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useForm, type FieldError, type UseFormRegisterReturn } from 'react-hook-form';
import { ArrowIcon, ButtonLink, CheckIcon, SlotText } from '@/components/ee/primitives';
import {
  BUDGET_LABELS,
  BUDGET_OPTIONS,
  INTEREST_LABELS,
  INTEREST_OPTIONS,
  inquirySchema,
  type InquiryInput,
  type InquiryResponse,
  type InterestOption,
} from '@/features/partners/schema';
import { cn } from '@/lib/utils';
import { track } from '@/lib/analytics/track';
import type { InquiryContent, Link } from '@/services/content';

const ENDPOINT = '/api/partner-inquiry';

type Status = { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'sent'; deckUrl?: string };

function Field({ id, label, error, children }: { id: string; label: string; error?: FieldError; children: ReactNode }) {
  return (
    <div className={cn('fm-field', error && 'is-invalid')}>
      <label htmlFor={id} className="fm-label">
        {label}
      </label>
      {children}
      {error?.message ? (
        <p id={`${id}-error`} className="fm-error">
          {error.message}
        </p>
      ) : null}
    </div>
  );
}

/** A question answered with chips: one choice (radio) or several (checkbox). */
function Chips<K extends string>({
  id,
  legend,
  options,
  labels,
  multiple,
  error,
  field,
}: {
  id: string;
  legend: string;
  options: readonly K[];
  labels: Record<K, string>;
  multiple?: boolean;
  error?: { message?: string };
  field: UseFormRegisterReturn;
}) {
  return (
    <fieldset
      className={cn('fm-span fm-set', error?.message && 'is-invalid')}
      aria-describedby={error?.message ? `${id}-error` : undefined}
    >
      <legend className="fm-label">{legend}</legend>
      <div className="fm-chips">
        {options.map((option) => (
          <label key={option} className={cn('fm-chip', multiple && 'fm-chip--check')}>
            <input type={multiple ? 'checkbox' : 'radio'} value={option} required={!multiple} {...field} />
            <span>{labels[option]}</span>
          </label>
        ))}
      </div>
      {error?.message ? (
        <p id={`${id}-error`} className="fm-error">
          {error.message}
        </p>
      ) : null}
    </fieldset>
  );
}

/** The answers as an email, so nothing is lost if the form cannot be delivered. */
function emailHref(to: string, values: InquiryInput): string {
  const body = [
    `Name: ${values.name}`,
    `Company: ${values.company}`,
    `Email: ${values.email}`,
    `Interested in: ${values.interests.map((key) => INTEREST_LABELS[key]).join(', ')}`,
    `Budget: ${BUDGET_LABELS[values.budget]}`,
  ].join('\n');
  return `mailto:${to}?subject=${encodeURIComponent('Partnering with Elite Entrepreneurs')}&body=${encodeURIComponent(body)}`;
}

/**
 * Partnership inquiry form: five questions, all required (React Hook Form + the shared Zod schema).
 *
 * Posts to /api/partner-inquiry, which delivers to the CRM and Slack. Success is shown only
 * when the server confirms delivery; there is no simulated success. Double submissions are
 * blocked twice over: the button is disabled while a request is in flight, and every attempt
 * from this form carries the same submission id, which the server de-duplicates.
 */
export function InquiryForm({
  content,
  bookCall,
  contactEmail,
  deckAvailable = false,
}: {
  content: InquiryContent;
  bookCall: Link | null;
  contactEmail: string;
  /** True once there is a partner deck to send. */
  deckAvailable?: boolean;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const submissionId = useRef<string | null>(null);
  const inFlight = useRef(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput>({
    resolver: standardSchemaResolver(inquirySchema),
    defaultValues: {
      name: '',
      company: '',
      email: '',
      interests: [],
      wantsDeck: false,
    },
    mode: 'onTouched',
  });

  // Links elsewhere on the page lead here with their answer already picked: `data-interest`
  // ticks an interest, `data-request-deck` ticks the deck box.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLElement>('[data-interest], [data-request-deck]');
      if (!link) return;
      const interest = INTEREST_OPTIONS.find((option) => option === link.dataset.interest);
      if (interest) {
        const picked = new Set<InterestOption>(getValues('interests'));
        setValue('interests', [...picked.add(interest)], { shouldValidate: true });
      } else if (deckAvailable) {
        setValue('wantsDeck', true);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [deckAvailable, getValues, setValue]);

  useEffect(() => {
    if (status.kind === 'sent') doneRef.current?.focus();
    if (status.kind === 'error') errorRef.current?.focus();
  }, [status]);

  const onValid = async (values: InquiryInput) => {
    if (inFlight.current) return;
    inFlight.current = true;
    submissionId.current ??= crypto.randomUUID();
    setStatus({ kind: 'idle' });

    const honeypot = (document.getElementById(id('website')) as HTMLInputElement | null)?.value ?? '';
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, submissionId: submissionId.current, website: honeypot }),
      });
      const data = (await response.json().catch(() => null)) as InquiryResponse | null;
      if (response.ok && data?.ok) {
        track('partner_inquiry');
        setStatus({ kind: 'sent', deckUrl: data.deckUrl });
        return;
      }
      const error = data && !data.ok ? data.error : 'failed';
      setStatus({
        kind: 'error',
        message:
          error === 'unavailable'
            ? content.unavailableMessage
            : error === 'rate_limited'
              ? 'Too many attempts in a short time. Please wait a few minutes and try again.'
              : error === 'invalid'
                ? 'Some details could not be accepted. Please check the form and try again.'
                : content.errorMessage,
      });
    } catch {
      setStatus({ kind: 'error', message: content.errorMessage });
    } finally {
      inFlight.current = false;
    }
  };

  if (status.kind === 'sent') {
    return (
      <div ref={doneRef} className="fm-done" role="status" tabIndex={-1}>
        <span className="fm-done__icon" aria-hidden="true">
          <CheckIcon />
        </span>
        <p className="fm-done__title">
          <SlotText text={content.successMessage} />
        </p>
        {status.deckUrl ? (
          <div className="fm-done__next">
            <ButtonLink link={{ label: 'Open the partner deck', href: status.deckUrl, external: true }} />
          </div>
        ) : null}
        {bookCall ? (
          <div className="fm-done__next">
            <p className="fm-done__text">Want to lock in a time now?</p>
            <ButtonLink link={bookCall} />
          </div>
        ) : (
          <p className="fm-done__text">
            Anything to add? Email{' '}
            <a className="tlink" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
          </p>
        )}
      </div>
    );
  }

  const input = (name: 'name' | 'company' | 'email', type: 'text' | 'email', autoComplete: string) => (
    <input
      id={id(name)}
      className="fm-input"
      type={type}
      autoComplete={autoComplete}
      aria-required="true"
      aria-invalid={errors[name] ? true : undefined}
      aria-describedby={errors[name] ? `${id(name)}-error` : undefined}
      {...register(name)}
    />
  );
  const busy = isSubmitting;

  return (
    <form
      className="fm pt-form"
      noValidate
      onSubmit={(event) => void handleSubmit(onValid)(event)}
      aria-busy={busy}
      aria-labelledby="pt-inq-title"
    >
      <div className="fm-grid">
        <Field id={id('name')} label="Name" error={errors.name}>
          {input('name', 'text', 'name')}
        </Field>
        <Field id={id('company')} label="Company" error={errors.company}>
          {input('company', 'text', 'organization')}
        </Field>
        <div className="fm-span">
          <Field id={id('email')} label="Work email" error={errors.email}>
            {input('email', 'email', 'email')}
          </Field>
        </div>
        <Chips
          id={id('interests')}
          legend="What are you interested in?"
          options={INTEREST_OPTIONS}
          labels={INTEREST_LABELS}
          multiple
          error={errors.interests}
          field={register('interests')}
        />
        <Chips
          id={id('budget')}
          legend="What’s your budget?"
          options={BUDGET_OPTIONS}
          labels={BUDGET_LABELS}
          error={errors.budget}
          field={register('budget')}
        />
        {deckAvailable ? (
          <label className="fm-span iv-consent">
            <input type="checkbox" {...register('wantsDeck')} />
            <span>Send me the partner deck.</span>
          </label>
        ) : null}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill every field. */}
      <div className="fm-hp" aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {status.kind === 'error' ? (
        <div ref={errorRef} className="fm-alert" role="alert" tabIndex={-1}>
          <p>{status.message}</p>
          <a className="tlink" href={emailHref(contactEmail, getValues())}>
            Email us these answers
          </a>
        </div>
      ) : null}

      <div className="fm-actions">
        <button type="submit" className="btn btn--primary fm-submit" disabled={busy} aria-disabled={busy}>
          <span className="btn__label">{busy ? 'Sending…' : content.submitLabel}</span>
          <span className="btn__chip" aria-hidden="true">
            {busy ? <span className="fm-spinner" /> : <ArrowIcon />}
          </span>
        </button>
      </div>
    </form>
  );
}
