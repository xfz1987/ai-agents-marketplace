import { ApolloClient, InMemoryCache, createHttpLink, ApolloLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: process.env.GRAPHQL_URL || 'http://localhost:3111/graphql',
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('access-token');
  // Remove quotes from JSON storage
  const cleanToken = token ? token.replace(/^"|"$/g, '') : null;

  return {
    headers: {
      ...headers,
      authorization: cleanToken ? `Bearer ${cleanToken}` : '',
    },
  };
});

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          agents: {
            keyArgs: ['filter'],
            merge(existing, incoming) {
              return incoming;
            },
          },
        },
      },
    },
  }),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});
