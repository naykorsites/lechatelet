import { createFileRoute } from '@tanstack/react-router';
import { messagesQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { Messages } from '@/components/cms/messages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/_authenticated/admin/messages')({
  loader: ({ context }) => context.queryClient.ensureQueryData(messagesQuery()),
  head: () => metadata('Messages · studio.', 'Messages reçus depuis le site.', true),
  component: Messages,
  errorComponent: Failure,
  notFoundComponent: Missing,
});
