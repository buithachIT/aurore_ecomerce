'use client';

import { HttpLink } from '@apollo/client';
import {
  ApolloNextAppProvider,
  ApolloClient,
  InMemoryCache,
} from '@apollo/client-integration-nextjs';
import { WPGRAPHQL_URL } from '@/config';

function makeClient() {
  const httpLink = new HttpLink({
    uri: WPGRAPHQL_URL,
    credentials: 'include',
  });

  return new ApolloClient({
    cache: new InMemoryCache({
      typePolicies: {
        SimpleProduct: {
          fields: {
            image: {
              merge: true,
            },
          },
        },
        VariableProduct: {
          fields: {
            image: {
              merge: true,
            },
          },
        },
      },
    }),
    link: httpLink,
  });
}

export function ApolloWrapper({ children }: React.PropsWithChildren) {
  return (
    <ApolloNextAppProvider makeClient={makeClient}>
      {children}
    </ApolloNextAppProvider>
  );
}
