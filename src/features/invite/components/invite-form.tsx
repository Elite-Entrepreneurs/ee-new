'use client';

import { ArrowLeft, Mail } from 'lucide-react';
import { ArrowIcon, CheckIcon, ICON_STROKE } from '@/components/ee/primitives';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useForm, type FieldError, type UseFormRegisterReturn } from 'react-hook-form';
import {
  BUYING_LABELS,
  BUYING_OPTIONS,
  FORMAT_LABELS,
  FORMAT_OPTIONS,
  INDUSTRY_LABELS,
  INDUSTRY_OPTIONS,
  MAX_OBSTACLES,
  MEET_LABELS,
  MEET_OPTIONS,
  OBSTACLE_LABELS,
  OBSTACLE_OPTIONS,
  REVENUE_LABELS,
  REVENUE_OPTIONS,
  SOURCE_LABELS,
  SOURCE_OPTIONS,
  TEAM_LABELS,
  TEAM_OPTIONS,
  inviteSchema,
  type InviteInput,
  type InviteResponse,
} from '@/features/invite/schema';
import { cn } from '@/lib/utils';
import type { InvitePageContent } from '@/services/content';

const ENDPOINT = '/api/invite-request';

/** The popup walks through the four groups one at a time; each step validates only its own fields. */
const STEPS: readonly { title: string; fields: readonly (keyof InviteInput)[] }[] = [
  { title: 'About you', fields: ['name', 'email', 'linkedin', 'city', 'phone', 'instagram'] },
  { title: 'Your business', fields: ['company', 'role', 'website', 'industry', 'revenue', 'team'] },
  { title: 'Right now', fields: ['obstacles', 'challenge', 'meet', 'offer', 'buying'] },
  { title: 'Events', fields: ['formats', 'source', 'referrer', 'partnerConsent'] },
];
const LAST_STEP = STEPS.length - 1;

type Status = { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'sent' };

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
            <input type={multiple ? 'checkbox' : 'radio'} value={option} disabled={isDisabled?.(option)} {...field} />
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

/** A group of questions. Numbered on the page; in the stepped popup only the active one shows. */
function Group({
  index,
  title,
  hidden,
  children,
}: {
  index?: string;
  title: string;
  hidden?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="iv-group" aria-label={title} hidden={hidden}>
      <h2 className="iv-group__title" tabIndex={-1}>
        {index ? <span className="iv-group__num">{index}</span> : null}
        {title}
      </h2>
      <div className="fm-grid">{children}</div>
    </section>
  );
}

/**
 * Invite request form (React Hook Form + the shared Zod schema in features/invite/schema.ts).
 *
 * Posts to /api/invite-request, which delivers to the CRM and Slack. Success is shown only
 * when the server confirms delivery. Double submissions are blocked twice over: the button is
 * disabled while a request is in flight, and every attempt from this form carries the same
 * submission id, which the server de-duplicates.
 */
export function InviteForm({
  content,
  contactEmail,
  accepting = true,
  stepped = false,
  labelledBy = 'iv-title',
  onSent,
}: {
  /** One group at a time with a progress bar (the popup), instead of the whole form (the page). */
  stepped?: boolean;
  /** Id of the element that titles the form. */
  labelledBy?: string;
  onSent?: () => void;
  content: InvitePageContent['form'];
  contactEmail: string;
  /** False while no destination is configured: the email path is shown before the first field. */
  accepting?: boolean;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const submissionId = useRef<string | null>(null);
  const inFlight = useRef(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [step, setStep] = useState(0);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<InviteInput>({
    resolver: standardSchemaResolver(inviteSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      linkedin: '',
      instagram: '',
      city: '',
      company: '',
      role: '',
      website: '',
      obstacles: [],
      challenge: '',
      meet: [],
      offer: '',
      buying: [],
      formats: [],
      referrer: '',
      partnerConsent: false,
    },
    mode: 'onTouched',
  });

  const obstacles = watch('obstacles');
  const obstaclesFull = (obstacles?.length ?? 0) >= MAX_OBSTACLES;

  /** Moves to a step and puts focus on its title so screen readers announce it. */
  const goTo = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => {
      const title = formRef.current?.querySelector<HTMLElement>('.iv-group:not([hidden]) .iv-group__title');
      title?.focus({ preventScroll: true });
      formRef.current?.closest<HTMLElement>('.iv-modal__body')?.scrollTo({ top: 0 });
    });
  };

  const next = async () => {
    const ok = await trigger([...STEPS[step]!.fields], { shouldFocus: true });
    if (ok) goTo(step + 1);
  };

  /** A failed final submit jumps to the first step that holds an error. */
  const onInvalid = (invalid: Record<string, unknown>) => {
    if (!stepped) return;
    const at = STEPS.findIndex((s) => s.fields.some((f) => f in invalid));
    if (at >= 0 && at !== step) goTo(at);
  };

  useEffect(() => {
    if (status.kind === 'sent') onSent?.();
  }, [status.kind, onSent]);

  useEffect(() => {
    if (status.kind === 'sent') doneRef.current?.focus();
    if (status.kind === 'error') errorRef.current?.focus();
  }, [status]);

  const onValid = async (values: InviteInput) => {
    if (inFlight.current) return;
    inFlight.current = true;
    submissionId.current ??= crypto.randomUUID();
    setStatus({ kind: 'idle' });

    const honeypot = (document.getElementById(id('url')) as HTMLInputElement | null)?.value ?? '';
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, submissionId: submissionId.current, url: honeypot }),
      });
      const data = (await response.json().catch(() => null)) as InviteResponse | null;
      if (response.ok && data?.ok) {
        setStatus({ kind: 'sent' });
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
        <p className="fm-done__title">{content.successTitle}</p>
        <p className="fm-done__text">{content.successText}</p>
      </div>
    );
  }

  type TextName = 'name' | 'email' | 'phone' | 'linkedin' | 'instagram' | 'city' | 'company' | 'role' | 'website';
  const describedBy = (name: TextName | 'challenge' | 'offer' | 'referrer', hint = false) =>
    errors[name] ? `${id(name)}-error` : hint ? `${id(name)}-hint` : undefined;
  const input = (
    name: TextName,
    opts: { type?: string; autoComplete?: string; inputMode?: 'email' | 'tel' | 'url' },
  ) => (
    <input
      id={id(name)}
      className="fm-input"
      type={opts.type ?? 'text'}
      inputMode={opts.inputMode}
      autoComplete={opts.autoComplete}
      aria-invalid={errors[name] ? true : undefined}
      aria-describedby={describedBy(name, name === 'linkedin')}
      {...register(name)}
    />
  );
  const busy = isSubmitting;
  const grp = (i: number) => (stepped ? { hidden: step !== i } : { index: `0${i + 1}` });

  return (
    <form
      ref={formRef}
      className={cn('fm iv-form', stepped && 'iv-form--stepped')}
      noValidate
      onSubmit={(event) => {
        // Enter inside a field moves to the next step instead of submitting early.
        if (stepped && step < LAST_STEP) {
          event.preventDefault();
          void next();
          return;
        }
        void handleSubmit(onValid, onInvalid)(event);
      }}
      aria-busy={busy}
      aria-labelledby={labelledBy}
    >
      {stepped ? (
        <div className="iv-progress">
          <p className="iv-progress__meta">
            <span>
              Step {step + 1} of {STEPS.length}
            </span>
            <span>{STEPS[step]!.title}</span>
          </p>
          <div
            className="iv-progress__bar"
            role="progressbar"
            aria-label="Form progress"
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-valuenow={step + 1}
            aria-valuetext={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]!.title}`}
          >
            <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>
      ) : null}
      {accepting ? null : (
        <p className="fm-closed" role="note">
          <Mail className="fm-closed__icon" size={16} aria-hidden="true" {...ICON_STROKE} />
          <span>
            We’re not taking requests through this form just yet. Email us at{' '}
            <a className="tlink" href={`mailto:${contactEmail}?subject=Invite%20request`}>
              {contactEmail}
            </a>{' '}
            and we’ll get back to you.
          </span>
        </p>
      )}
      <p className="fm-note">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      <Group title="About you" {...grp(0)}>
        <Field id={id('name')} label="Full name" error={errors.name}>
          {input('name', { autoComplete: 'name' })}
        </Field>
        <Field id={id('email')} label="Email" error={errors.email}>
          {input('email', { type: 'email', inputMode: 'email', autoComplete: 'email' })}
        </Field>
        <Field
          id={id('linkedin')}
          label="LinkedIn"
          error={errors.linkedin}
          hint="Your profile link. It helps us get to know you before we meet."
        >
          {input('linkedin', { type: 'url', inputMode: 'url', autoComplete: 'url' })}
        </Field>
        <Field id={id('city')} label="City" error={errors.city}>
          {input('city', { autoComplete: 'address-level2' })}
        </Field>
        <Field id={id('phone')} label="Phone" error={errors.phone} optional>
          {input('phone', { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}
        </Field>
        <Field id={id('instagram')} label="Instagram" error={errors.instagram} optional>
          {input('instagram', {})}
        </Field>
      </Group>

      <Group title="Your business" {...grp(1)}>
        <Field id={id('company')} label="Company" error={errors.company}>
          {input('company', { autoComplete: 'organization' })}
        </Field>
        <Field id={id('role')} label="Your role" error={errors.role}>
          {input('role', { autoComplete: 'organization-title' })}
        </Field>
        <div className="fm-span">
          <Field id={id('website')} label="Company website" error={errors.website} optional>
            {input('website', { type: 'url', inputMode: 'url' })}
          </Field>
        </div>
        <Chips
          id={id('industry')}
          legend="Industry"
          options={INDUSTRY_OPTIONS}
          labels={INDUSTRY_LABELS}
          required
          error={errors.industry}
          field={register('industry')}
        />
        <Chips
          id={id('revenue')}
          legend="Annual revenue"
          options={REVENUE_OPTIONS}
          labels={REVENUE_LABELS}
          required
          hint="Kept private. It helps us put you in rooms with people at your stage."
          error={errors.revenue}
          field={register('revenue')}
        />
        <Chips
          id={id('team')}
          legend="Team size"
          options={TEAM_OPTIONS}
          labels={TEAM_LABELS}
          required
          error={errors.team}
          field={register('team')}
        />
      </Group>

      <Group title="Right now" {...grp(2)}>
        <Chips
          id={id('obstacles')}
          legend="What’s your biggest obstacle?"
          note={`Choose up to ${MAX_OBSTACLES}`}
          options={OBSTACLE_OPTIONS}
          labels={OBSTACLE_LABELS}
          multiple
          required
          error={errors.obstacles}
          field={register('obstacles')}
          isDisabled={(option) => obstaclesFull && !obstacles.includes(option)}
        />
        <div className="fm-span">
          <Field id={id('challenge')} label="Tell us more about it" error={errors.challenge} optional>
            <textarea
              id={id('challenge')}
              className="fm-input fm-textarea"
              rows={3}
              aria-invalid={errors.challenge ? true : undefined}
              aria-describedby={describedBy('challenge')}
              {...register('challenge')}
            />
          </Field>
        </div>
        <Chips
          id={id('meet')}
          legend="Who do you want to meet?"
          note="Choose any"
          options={MEET_OPTIONS}
          labels={MEET_LABELS}
          multiple
          required
          error={errors.meet}
          field={register('meet')}
        />
        <div className="fm-span">
          <Field
            id={id('offer')}
            label="What could you help others in the room with?"
            error={errors.offer}
            hint="An expertise, an intro, a lesson learned the hard way."
            optional
          >
            <textarea
              id={id('offer')}
              className="fm-input fm-textarea"
              rows={3}
              aria-invalid={errors.offer ? true : undefined}
              aria-describedby={describedBy('offer', true)}
              {...register('offer')}
            />
          </Field>
        </div>
        <Chips
          id={id('buying')}
          legend="Planning to buy or hire for any of these in the next six months?"
          note="Optional, choose any"
          options={BUYING_OPTIONS}
          labels={BUYING_LABELS}
          multiple
          field={register('buying')}
        />
      </Group>

      <Group title="Events" {...grp(3)}>
        <Chips
          id={id('formats')}
          legend="Which events interest you?"
          note="Optional, choose any"
          options={FORMAT_OPTIONS}
          labels={FORMAT_LABELS}
          multiple
          field={register('formats')}
        />
        <Chips
          id={id('source')}
          legend="How did you hear about us?"
          options={SOURCE_OPTIONS}
          labels={SOURCE_LABELS}
          required
          error={errors.source}
          field={register('source')}
        />
        <div className="fm-span">
          <Field id={id('referrer')} label="Did someone refer you? Who?" error={errors.referrer} optional>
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
        <label className="fm-span iv-consent">
          <input type="checkbox" {...register('partnerConsent')} />
          <span>
            You can share my details with event partners whose products or services may be a fit for my business.
          </span>
        </label>
      </Group>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill every field. */}
      <div className="fm-hp" aria-hidden="true">
        <label htmlFor={id('url')}>URL</label>
        <input id={id('url')} name="url" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {status.kind === 'error' ? (
        <div ref={errorRef} className="fm-alert" role="alert" tabIndex={-1}>
          <p>{status.message}</p>
          <a className="tlink" href={`mailto:${contactEmail}?subject=Invite%20request`}>
            {contactEmail}
          </a>
        </div>
      ) : null}

      <div className="fm-actions">
        {stepped && step > 0 ? (
          <button type="button" className="btn btn--secondary" onClick={() => goTo(step - 1)} disabled={busy}>
            <ArrowLeft className="btn__icon" size={16} aria-hidden="true" {...ICON_STROKE} />
            <span className="btn__label">Back</span>
          </button>
        ) : null}
        {stepped && step < LAST_STEP ? (
          <button key="next" type="button" className="btn btn--primary fm-submit" onClick={() => void next()}>
            <span className="btn__label">Continue</span>
            <span className="btn__chip" aria-hidden="true">
              <ArrowIcon />
            </span>
          </button>
        ) : (
          <button
            key="submit"
            type="submit"
            className="btn btn--primary fm-submit"
            disabled={busy}
            aria-disabled={busy}
          >
            <span className="btn__label">{busy ? 'Sending…' : content.submitLabel}</span>
            <span className="btn__chip" aria-hidden="true">
              {busy ? <span className="fm-spinner" /> : <ArrowIcon />}
            </span>
          </button>
        )}
      </div>
    </form>
  );
}
