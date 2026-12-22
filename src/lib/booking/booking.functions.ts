import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { takenRanges } from './booking.server';

/** Public: the nights already taken in a room. */
export const getAvailability = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ roomId: z.string().uuid() }))
  .handler(async ({ data }) => ({ taken: await takenRanges(data.roomId) }));
