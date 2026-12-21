import { QueryClient } from '@tanstack/react-query';

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        select: (data: any) => {
          return data.data;
        },
        structuralSharing: false,
      },
    },
  });

let browserQueryClient: QueryClient | undefined;

// Server renders get their own client because dehydrate() serialises the whole cache.
export function getQueryClient() {
  if (typeof window === 'undefined') return makeQueryClient();
  return (browserQueryClient ??= makeQueryClient());
}
