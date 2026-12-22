'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useForm, type FieldError, type UseFormRegisterReturn } from 'react-hook-form';
import { ArrowIcon, ButtonLink, CheckIcon, SlotText } from '@/components/ee/primitives';
import {
  AUDIENCE_LABELS,
  AUDIENCE_OPTIONS,
  BUDGET_LABELS,
  BUDGET_OPTIONS,
  EXPERIENCE_LABELS,
  EXPERIENCE_OPTIONS,
  MAX_OUTCOMES,
  OUTCOME_LABELS,
  OUTCOME_OPTIONS,
  PARTNERSHIP_LABELS,
  PARTNERSHIP_OPTIONS,
  SOURCE_LABELS,
  SOURCE_OPTIONS,
  TIMING_LABELS,
  TIMING_OPTIONS,
  inquirySchema,
  type InquiryInput,
  type InquiryResponse,
} from '@/features/partners/schema';
import { cn } from '@/lib/utils';
import { track } from '@/lib/analytics/track';
import type { InquiryContent, Link } from '@/services/content';

const ENDPOINT = '/api/partner-inquiry';

type Status = { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'sent'; deckUrl?: string };

function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: FieldError;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn('fm-field', error && 'is-invalid')}>
      <label htmlFor={id} className="fm-label">
        {label}
        {optional ? (
          <span className="fm-optional">Optional</span>
        ) : (
          <span className="fm-req" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error?.message ? (
        <p id={`${id}-error`} className="fm-error">
          {error.message}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="fm-hint">
          {hint}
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
  required,
  note,
  hint,
  error,
  field,
  isDisabled,
}: {
  id: string;
  legend: string;
  options: readonly K[];
  labels: Record<K, string>;
  multiple?: boolean;
  required?: boolean;
  /** Small text beside the legend, e.g. "Choose up to 3". */
  note?: string;
  hint?: string;
  error?: { message?: string };
  field: UseFormRegisterReturn;
  isDisabled?: (option: K) => boolean;
}) {
  const describedBy = error?.message ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <fieldset className={cn('fm-span fm-set', error?.message && 'is-invalid')} aria-describedby={describedBy}>
      <legend className="fm-label">
        {legend}
        {/* Word joiner: the asterisk never wraps away from the question. */}
        {required ? '\u2060' : null}
        {required ? (
          <span className="fm-req" aria-hidden="true">
            *
          </span>
        ) : null}
        {note || !required ? <span className="fm-optional">{note ?? 'Optional'}</span> : null}
      </legend>
      <div className="fm-chips">
        {options.map((option) => (
          <label key={option} className={cn('fm-chip', multiple && 'fm-chip--check')}>
            <input
              type={multiple ? 'checkbox' : 'radio'}
              value={option}
              required={!multiple && required}
              disabled={isDisabled?.(option)}
              {...field}
            />
            <span>{labels[option]}</span>
          </label>
        ))}
      </div>
      {error?.message ? (
        <p id={`${id}-error`} className="fm-error">
          {error.message}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="fm-hint">
          {hint}
        </p>
      ) : null}
    </fieldset>
  );
}

/** A group of questions. The section heading above is an h2, so groups are h3. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pt-fgroup" aria-label={title}>
      <h3 className="pt-fgroup__title">{title}</h3>
      <div className="fm-grid">{children}</div>
    </section>
  );
}

/**
 * Partnership inquiry form (React Hook Form + the shared Zod schema).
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
  accepting = true,
  deckAvailable = false,
}: {
  content: InquiryContent;
  bookCall: Link | null;
  contactEmail: string;
  /** False while no destination is configured: the email path is shown before the first field. */
  accepting?: boolean;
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
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput>({
    resolver: standardSchemaResolver(inquirySchema),
    defaultValues: {
      name: '',
      company: '',
      role: '',
      email: '',
      linkedin: '',
      companyUrl: '',
      outcomes: [],
      audience: [],
      goals: '',
      referrer: '',
      wantsDeck: false,
    },
    mode: 'onTouched',
  });

  const outcomes = watch('outcomes');
  const outcomesFull = (outcomes?.length ?? 0) >= MAX_OUTCOMES;

  // "Request the partner deck" links lead here with the deck box already ticked.
  useEffect(() => {
    if (!deckAvailable) return;
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.('[data-request-deck]')) setValue('wantsDeck', true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [deckAvailable, setValue]);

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

  type TextName = 'name' | 'company' | 'role' | 'email' | 'linkedin' | 'companyUrl';
  const describedBy = (name: TextName | 'goals' | 'referrer', hint = false) =>
    errors[name] ? `${id(name)}-error` : hint ? `${id(name)}-hint` : undefined;
  const input = (
    name: TextName,
    opts: { type?: string; autoComplete?: string; inputMode?: 'email' | 'url'; required?: boolean; hint?: boolean },
  ) => (
    <input
      id={id(name)}
      className="fm-input"
      type={opts.type ?? 'text'}
      inputMode={opts.inputMode}
      autoComplete={opts.autoComplete}
      aria-required={opts.required ? 'true' : undefined}
      aria-invalid={errors[name] ? true : undefined}
      aria-describedby={describedBy(name, opts.hint)}
      {...register(name)}
    />
  );
  const busy = isSubmitting;

  // Nothing is set up to receive inquiries: lead with the email path instead of a long form.
  if (!accepting) {
    return (
      <div className="fm-closed" role="note">
        <p className="fm-closed__title">Start the conversation by email</p>
        <p className="fm-closed__text">
          Tell us about your brand and what you want from the room. We reply personally.
        </p>
        <a
          className="btn btn--primary"
          href={`mailto:${contactEmail}?subject=Partnering%20with%20Elite%20Entrepreneurs`}
        >
          <span className="btn__label">Email {contactEmail}</span>
          <span className="btn__chip" aria-hidden="true">
            <ArrowIcon />
          </span>
        </a>
      </div>
    );
  }

  return (
    <form
      className="fm pt-form"
      noValidate
      onSubmit={(event) => void handleSubmit(onValid)(event)}
      aria-busy={busy}
      aria-labelledby="pt-inq-title"
    >
      <p className="fm-note">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      <Group title="About you">
        <Field id={id('name')} label="Name" error={errors.name}>
          {input('name', { autoComplete: 'name', required: true })}
        </Field>
        <Field id={id('company')} label="Company" error={errors.company}>
          {input('company', { autoComplete: 'organization', required: true })}
        </Field>
        <Field id={id('role')} label="Role" error={errors.role}>
          {input('role', { autoComplete: 'organization-title', required: true })}
        </Field>
        <Field id={id('email')} label="Work email" error={errors.email}>
          {input('email', { type: 'email', inputMode: 'email', autoComplete: 'email', required: true })}
        </Field>
        <Field
          id={id('linkedin')}
          label="LinkedIn"
          error={errors.linkedin}
          hint="Your profile link, so we know who we’re talking to."
        >
          {input('linkedin', { type: 'url', inputMode: 'url', required: true, hint: true })}
        </Field>
        <Field id={id('companyUrl')} label="Company website" error={errors.companyUrl} optional>
          {input('companyUrl', { type: 'url', inputMode: 'url', autoComplete: 'url' })}
        </Field>
      </Group>

      <Group title="The partnership">
        <Chips
          id={id('partnershipType')}
          legend="What kind of partnership are you thinking about?"
          options={PARTNERSHIP_OPTIONS}
          labels={PARTNERSHIP_LABELS}
          required
          error={errors.partnershipType}
          field={register('partnershipType')}
        />
        <Chips
          id={id('outcomes')}
          legend="What’s the main outcome you want?"
          note={`Choose up to ${MAX_OUTCOMES}`}
          options={OUTCOME_OPTIONS}
          labels={OUTCOME_LABELS}
          multiple
          required
          error={errors.outcomes}
          field={register('outcomes')}
          isDisabled={(option) => outcomesFull && !outcomes.includes(option)}
        />
        <Chips
          id={id('audience')}
          legend="Who do you want to reach?"
          note="Choose any"
          options={AUDIENCE_OPTIONS}
          labels={AUDIENCE_LABELS}
          multiple
          required
          error={errors.audience}
          field={register('audience')}
        />
        <Chips
          id={id('experience')}
          legend="Have you sponsored events before?"
          options={EXPERIENCE_OPTIONS}
          labels={EXPERIENCE_LABELS}
          required
          error={errors.experience}
          field={register('experience')}
        />
      </Group>

      <Group title="Budget and timing">
        <Chips
          id={id('budget')}
          legend="Budget"
          options={BUDGET_OPTIONS}
          labels={BUDGET_LABELS}
          required
          error={errors.budget}
          field={register('budget')}
        />
        <Chips
          id={id('timing')}
          legend="When do you want to get started?"
          options={TIMING_OPTIONS}
          labels={TIMING_LABELS}
          required
          error={errors.timing}
          field={register('timing')}
        />
      </Group>

      <Group title="Last few">
        <div className="fm-span">
          <Field
            id={id('goals')}
            label="Anything else we should know?"
            error={errors.goals}
            hint="Past sponsorships, what a win looks like, dates you have in mind."
            optional
          >
            <textarea
              id={id('goals')}
              className="fm-input fm-textarea"
              rows={4}
              aria-invalid={errors.goals ? true : undefined}
              aria-describedby={describedBy('goals', true)}
              {...register('goals')}
            />
          </Field>
        </div>
        <Chips
          id={id('source')}
          legend="How did you find us?"
          options={SOURCE_OPTIONS}
          labels={SOURCE_LABELS}
          required
          error={errors.source}
          field={register('source')}
        />
        <div className="fm-span">
          <Field id={id('referrer')} label="Who referred you?" error={errors.referrer} optional>
            <input
              id={id('referrer')}
              className="fm-input"
              type="text"
              aria-invalid={errors.referrer ? true : undefined}
              aria-describedby={describedBy('referrer')}
              {...register('referrer')}
            />
          </Field>
        </div>
        {deckAvailable ? (
          <label className="fm-span iv-consent">
            <input type="checkbox" {...register('wantsDeck')} />
            <span>Send me the partner deck.</span>
          </label>
        ) : null}
      </Group>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill every field. */}
      <div className="fm-hp" aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {status.kind === 'error' ? (
        <div ref={errorRef} className="fm-alert" role="alert" tabIndex={-1}>
          <p>{status.message}</p>
          <a className="tlink" href={`mailto:${contactEmail}?subject=Partnering%20with%20Elite%20Entrepreneurs`}>
            {contactEmail}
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
