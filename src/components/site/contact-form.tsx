import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Check } from 'lucide-react';
import { contactSchema } from '@/lib/cms/contact';
import { sendContactMessage } from '@/lib/cms/public.functions';

const empty = { name: '', email: '', phone: '', dates: '', message: '', trap: '' };
type Key = keyof typeof empty;

export function ContactForm({ room, dates }: { room?: string; dates?: string }) {
  const [values, setValues] = useState({ ...empty, dates: dates ?? '', message: room ? `Bonjour, je souhaite séjourner dans : ${room}.\n` : '' });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const send = useServerFn(sendContactMessage);
  const mutation = useMutation({
    mutationFn: async (input: typeof empty) => {
      const result = await send({ data: input });
      if (!result.ok) throw new Error('not stored');
    },
  });
  const set = (key: Key, value: string) => setValues((v) => ({ ...v, [key]: value }));
  function submit(e: FormEvent) {
    e.preventDefault();
    if (mutation.isPending) return;
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<Key, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && key in empty && !next[key as Key]) next[key as Key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(values);
  }
  if (mutation.isSuccess) {
    return (
      <div className="ch-form-done" role="status">
        <span><Check size={26} /></span>
        <h2>Merci, votre message est bien parti.</h2>
        <p>Nous l’avons reçu et vous répondrons à l’adresse {values.email}.</p>
      </div>
    );
  }
  const field = (key: Key, label: string, props: { type?: string; autoComplete?: string; placeholder?: string; required?: boolean } = {}) => (
    <label className="ch-field">
      <span>{label}{props.required && <em aria-hidden="true"> *</em>}</span>
      <input name={key} type={props.type ?? 'text'} value={values[key]} onChange={(e) => set(key, e.target.value)} autoComplete={props.autoComplete} placeholder={props.placeholder} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `err-${key}` : undefined} />
      {errors[key] && <small id={`err-${key}`}>{errors[key]}</small>}
    </label>
  );
  return (
    <form className="ch-form" onSubmit={submit} noValidate>
      <div className="ch-form-row">
        {field('name', 'Nom', { autoComplete: 'name', required: true })}
        {field('email', 'E-mail', { type: 'email', autoComplete: 'email', required: true })}
      </div>
      <div className="ch-form-row">
        {field('phone', 'Téléphone', { type: 'tel', autoComplete: 'tel' })}
        {field('dates', 'Dates souhaitées', { placeholder: 'Du 12 au 14 juin, 2 personnes' })}
      </div>
      <label className="ch-field">
        <span>Message<em aria-hidden="true"> *</em></span>
        <textarea name="message" rows={6} value={values.message} onChange={(e) => set('message', e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'err-message' : undefined} />
        {errors.message && <small id="err-message">{errors.message}</small>}
      </label>
      <label className="ch-trap" aria-hidden="true">Ne pas remplir<input tabIndex={-1} autoComplete="off" value={values.trap} onChange={(e) => set('trap', e.target.value)} /></label>
      {mutation.isError && <p className="ch-form-error" role="alert">Votre message n’a pas pu être envoyé. Merci de réessayer dans un instant.</p>}
      <button type="submit" className="ch-button" disabled={mutation.isPending}>{mutation.isPending ? 'Envoi en cours…' : 'Envoyer le message'}</button>
    </form>
  );
}
