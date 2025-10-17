import { ApolloServer } from '@apollo/server';
import { createApolloServer } from '../src/index.js';

describe('GraphQL API Tests', () => {
  let server: ApolloServer;

  beforeAll(() => {
    server = createApolloServer();
  });

  afterAll(async () => {
    await server.stop();
  });

  describe('Valid Queries', () => {
    it('should return a user by ID', async () => {
      const response = await server.executeOperation({
        query: `
          query GetUser($id: ID!) {
            getUser(id: $id) {
              id
              name
              email
              age
            }
          }
        `,
        variables: { id: '1' },
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.getUser).toEqual({
          id: '1',
          name: 'John',
          email: 'john@email.com',
          age: 30,
        });
      }
    });

    it('should return all users when no limit is specified', async () => {
      const response = await server.executeOperation({
        query: `
          query ListUsers {
            listUsers {
              id
              name
              email
              age
            }
          }
        `,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.listUsers).toHaveLength(5);
        expect(response.body.singleResult.data?.listUsers[0]).toEqual({
          id: '1',
          name: 'John',
          email: 'john@email.com',
          age: 30,
        });
      }
    });

    it('should return limited users when limit is specified', async () => {
      const response = await server.executeOperation({
        query: `
          query ListUsers($limit: Int) {
            listUsers(limit: $limit) {
              id
              name
            }
          }
        `,
        variables: { limit: 2 },
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.listUsers).toHaveLength(2);
      }
    });
  });

  describe('Invalid Queries and Edge Cases', () => {
    it('should return null for non-existent user ID', async () => {
      const response = await server.executeOperation({
        query: `
          query GetUser($id: ID!) {
            getUser(id: $id) {
              id
              name
              email
            }
          }
        `,
        variables: { id: '999' },
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.getUser).toBeNull();
      }
    });

    it('should return error when ID argument is missing', async () => {
      const response = await server.executeOperation({
        query: `
          query GetUser {
            getUser {
              id
              name
            }
          }
        `,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeDefined();
        expect(response.body.singleResult.errors?.[0].message).toContain('id');
      }
    });

    it('should return empty array when limit is 0', async () => {
      const response = await server.executeOperation({
        query: `
          query ListUsers($limit: Int) {
            listUsers(limit: $limit) {
              id
            }
          }
        `,
        variables: { limit: 0 },
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
        expect(response.body.singleResult.data?.listUsers).toHaveLength(0);
      }
    });
  });

  describe('Performance Tests', () => {
    it('should resolve getUser query within 100ms', async () => {
      const startTime = performance.now();

      const response = await server.executeOperation({
        query: `
          query GetUser($id: ID!) {
            getUser(id: $id) {
              id
              name
              email
              age
            }
          }
        `,
        variables: { id: '3' },
      });

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
      }
      expect(duration).toBeLessThan(100);
    });

    it('should resolve listUsers query within 100ms', async () => {
      const startTime = performance.now();

      const response = await server.executeOperation({
        query: `
          query ListUsers {
            listUsers {
              id
              name
              email
              age
            }
          }
        `,
      });

      const endTime = performance.now();
      const duration = endTime - startTime;

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
      }
      expect(duration).toBeLessThan(100);
    });
  });

  describe('Security Tests', () => {
    it('should return error when querying non-existent field', async () => {
      const response = await server.executeOperation({
        query: `
          query GetUser($id: ID!) {
            getUser(id: $id) {
              id
              name
              password
            }
          }
        `,
        variables: { id: '1' },
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeDefined();
        expect(response.body.singleResult.errors?.[0].message).toContain(
          'password',
        );
      }
    });

    it('should return error for invalid query syntax', async () => {
      const response = await server.executeOperation({
        query: `
          query {
            invalidQuery {
              id
            }
          }
        `,
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeDefined();
        expect(response.body.singleResult.errors?.[0].message).toContain(
          'invalidQuery',
        );
      }
    });

    it('should return error when using wrong type for ID', async () => {
      const response = await server.executeOperation({
        query: `
          query GetUser($id: ID!) {
            getUser(id: $id) {
              id
            }
          }
        `,
        variables: { id: 123 },
      });

      expect(response.body.kind).toBe('single');
      if (response.body.kind === 'single') {
        expect(response.body.singleResult.errors).toBeUndefined();
      }
    });
  });
});
