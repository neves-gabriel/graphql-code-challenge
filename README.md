# GraphQL API

Simple GraphQL API built with TypeScript and Apollo Server for a coding challenge.

## Setup

```bash
npm install
npm start
```

Server runs at `http://localhost:4000`

## API

### Queries

**getUser(id: ID!)** - Get user by ID

```graphql
query {
  getUser(id: "1") {
    id
    name
    email
    age
  }
}
```

**listUsers(limit: Int)** - List users with optional limit

```graphql
query {
  listUsers(limit: 3) {
    id
    name
  }
}
```

## Testing

```bash
npm test
npm run test:watch
```

Tests cover:

- Valid queries
- Invalid input handling
- Performance (< 100ms)
- Security (schema validation)

## Docker

```bash
docker build -t graphql-api .
docker run -p 4000:4000 graphql-api
```

## Tech Stack

- TypeScript
- Node.js
- Apollo Server
- Jest
