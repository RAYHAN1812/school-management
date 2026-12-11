import { CheckCircle2, ClipboardCheck, Loader2, Send } from 'lucide-react';
import { useState } from 'react';
import { publicSchoolService } from '../../services/public-school.service';
import { getErrorMessage, getFieldErrors } from '../../utils/errors';

const EMPTY = {
  studentName: '',
  dateOfBirth: '',
  gender: '',
  classApplied: '',
  previousSchool: '',
  guardianName: '',
  relationship: '',
  guardianPhone: '',
  guardianEmail: '',
  address: '',
  message: '',
  website: '',
};

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20';

function Field({ label, name, required, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-800">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600" id={`${name}-error`}>{error}</span>}
    </label>
  );
}

export default function AdmissionSection({ content, SectionHeading }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const classes = (content.classes ?? []).map((item) => item?.name).filter(Boolean);
  const highlights = (content.highlights ?? []).map((item) => item?.text).filter(Boolean);

  const bind = (name) => ({
    name,
    value: form[name],
    onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    className: inputClass,
  });

  async function submit(event) {
    event.preventDefault();
    setErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim() || null]));
      payload.website = form.website;
      setResult(await publicSchoolService.apply(payload));
      setForm(EMPTY);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      setFormError(Object.keys(fieldErrors).length ? 'Please check the highlighted fields.' : getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="admission" className="scroll-mt-20 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-24">
        <div>
          <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} />
          {highlights.length > 0 && (
            <ul className="space-y-3">
              {highlights.map((item, index) => (
                <li key={index} className="flex gap-3 text-sm leading-6 text-slate-700">
                  <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <span className="whitespace-pre-line">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-8">
          {!content.open ? (
            <p className="whitespace-pre-line rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm leading-6 text-slate-600">
              {content.closedText}
            </p>
          ) : result ? (
            <div className="rounded-2xl bg-white p-8 text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
              <h3 className="mt-4 text-xl font-semibold text-slate-900">{content.successTitle}</h3>
              <p className="mx-auto mt-2 max-w-md whitespace-pre-line text-sm leading-6 text-slate-600">{content.successText}</p>
              {result.reference && (
                <p className="mt-4 text-sm text-slate-700">
                  Reference: <span className="font-mono font-semibold">{result.reference}</span>
                </p>
              )}
              <button type="button" onClick={() => setResult(null)} className="mt-6 text-sm font-semibold text-brand-800 underline underline-offset-2">
                Submit another application
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-6">
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-1 text-sm font-semibold uppercase tracking-wide text-brand-800">Student</legend>
                <div className="sm:col-span-2">
                  <Field label="Student’s full name" name="studentName" required error={errors.studentName}>
                    <input type="text" autoComplete="off" required maxLength={120} {...bind('studentName')} />
                  </Field>
                </div>
                <Field label="Class applying for" name="classApplied" required error={errors.classApplied}>
                  <select required {...bind('classApplied')}>
                    <option value="">Choose a class</option>
                    {classes.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                </Field>
                <Field label="Date of birth" name="dateOfBirth" error={errors.dateOfBirth}>
                  <input type="date" max={new Date().toISOString().slice(0, 10)} {...bind('dateOfBirth')} />
                </Field>
                <Field label="Gender" name="gender" error={errors.gender}>
                  <select {...bind('gender')}>
                    <option value="">Prefer not to say</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </Field>
                <Field label="Previous school" name="previousSchool" error={errors.previousSchool}>
                  <input type="text" maxLength={160} {...bind('previousSchool')} />
                </Field>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-1 text-sm font-semibold uppercase tracking-wide text-brand-800">Parent or guardian</legend>
                <Field label="Full name" name="guardianName" required error={errors.guardianName}>
                  <input type="text" autoComplete="name" required maxLength={120} {...bind('guardianName')} />
                </Field>
                <Field label="Relationship to student" name="relationship" error={errors.relationship}>
                  <input type="text" placeholder="Father, Mother, Guardian…" maxLength={40} {...bind('relationship')} />
                </Field>
                <Field label="Phone" name="guardianPhone" required error={errors.guardianPhone}>
                  <input type="tel" autoComplete="tel" required maxLength={30} placeholder="01XXXXXXXXX" {...bind('guardianPhone')} />
                </Field>
                <Field label="Email" name="guardianEmail" error={errors.guardianEmail}>
                  <input type="email" autoComplete="email" maxLength={160} {...bind('guardianEmail')} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Address" name="address" error={errors.address}>
                    <textarea rows={2} maxLength={300} {...bind('address')} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Anything else the school should know?" name="message" error={errors.message}>
                    <textarea rows={3} maxLength={1000} {...bind('message')} />
                  </Field>
                </div>
              </fieldset>

              {/* Honeypot for bots; hidden from people and screen readers. */}
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label>
                  Website
                  <input type="text" tabIndex={-1} autoComplete="off" {...bind('website')} />
                </label>
              </div>

              {formError && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{formError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60 sm:w-auto"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                {content.submitLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
