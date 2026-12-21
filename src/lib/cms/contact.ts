import { z } from 'zod';

/** Rules for a message sent from the public contact form. */
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Indiquez votre nom.').max(120, 'Nom trop long.'),
  email: z.string().trim().email('Indiquez une adresse e-mail valide.').max(255, 'Adresse trop longue.'),
  phone: z.string().trim().max(40, 'Numéro trop long.').default(''),
  dates: z.string().trim().max(120, 'Texte trop long.').default(''),
  message: z.string().trim().min(1, 'Écrivez votre message.').max(3000, 'Message trop long (3000 caractères maximum).'),
  trap: z.string().max(200).default(''),
});
export type ContactInput = z.input<typeof contactSchema>;
