import { ApolloServer } from '@apollo/server';

const Users = [
  {
    id: '1',
    name: 'John',
    email: 'john@email.com',
    age: 30,
  },
  {
    id: '3',
    name: 'Lucas',
    email: 'lucas@email.com',
    age: 32,
  },
  {
    id: '4',
    name: 'Gabriel',
    email: 'gabriel@email.com',
    age: 24,
  },
  {
    id: '6',
    name: 'Sarah',
    email: 'sarah@email.com',
    age: 56,
  },
  {
    id: '99',
    name: 'Abraham',
    email: 'abraham@email.com',
    age: 55,
  },
];

const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
    age: Int
  }

  type Query {
    getUser(id: ID!): User
    listUsers(limit: Int): [User!]!
  }
`;

const resolvers = {
  Query: {
    getUser(parent, args, contextValue, info) {
      return Users.find((user) => user.id === args.id);
    },
    listUsers(parent, args, contextValue, info) {
      if (args.limit !== undefined && args.limit !== null) {
        return Users.slice(0, args.limit);
      } else {
        return Users;
      }
    },
  },
};

export function createApolloServer() {
  return new ApolloServer({
    typeDefs,
    resolvers,
  });
}
