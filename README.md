# ExpressJS GraphQL API with Prisma and PostgreSQL

A complete ExpressJS API with JWT authentication, Prisma ORM, Apollo GraphQL, and PostgreSQL integration.

## Features

- 🔐 JWT Authentication (Register/Login)
- 🗄️ PostgreSQL database with Prisma ORM
- 🚀 GraphQL API with Apollo Server
- 👥 User management (CRUD operations)
- 📝 Post management with user relationships
- 🔑 API key authentication for additional security
- 🐳 Docker support for database

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Environment Variables
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/express_api_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
API_KEY="your-api-key-here"
```

### 3. Start PostgreSQL Database
```bash
docker-compose up -d postgres
```

### 4. Run Database Migrations
```bash
npm run db:generate
npm run db:migrate
```

### 5. Start the Server
```bash
npm run dev
```

The API will be available at:
- GraphQL Playground: http://localhost:4000/graphql
- Health Check: http://localhost:4000/health

## API Usage

### Authentication

#### Register a new user:
```graphql
mutation {
  register(input: {
    email: "user@example.com"
    password: "password123"
    name: "John Doe"
  }) {
    token
    user {
      id
      email
      name
    }
  }
}
```

#### Login:
```graphql
mutation {
  login(input: {
    email: "user@example.com"
    password: "password123"
  }) {
    token
    user {
      id
      email
      name
    }
  }
}
```

### Protected Queries (Require Authorization header)

Add to headers:
```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN",
  "x-api-key": "your-api-key-here"
}
```

#### Get current user:
```graphql
query {
  me {
    id
    email
    name
    posts {
      id
      title
      content
    }
  }
}
```

#### Create a post:
```graphql
mutation {
  createPost(input: {
    title: "My First Post"
    content: "This is the content of my first post"
    published: true
  }) {
    id
    title
    content
    published
    author {
      name
    }
  }
}
```

#### Get all posts:
```graphql
query {
  posts {
    id
    title
    content
    published
    author {
      name
      email
    }
    createdAt
  }
}
```

## Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run db:migrate` - Run Prisma migrations
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio

## Database Schema

### User Model
- `id`: String (Primary Key)
- `email`: String (Unique)
- `password`: String (Hashed)
- `name`: String (Optional)
- `createdAt`: DateTime
- `updatedAt`: DateTime
- `posts`: Post[] (Relation)

### Post Model
- `id`: String (Primary Key)
- `title`: String
- `content`: String (Optional)
- `published`: Boolean
- `authorId`: String (Foreign Key)
- `author`: User (Relation)
- `createdAt`: DateTime
- `updatedAt`: DateTime

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- API key validation
- Protected GraphQL resolvers
- User authorization for post operations

## Development Tools

- **Adminer**: Database management UI at http://localhost:8080
- **Prisma Studio**: Database browser with `npm run db:studio`
- **GraphQL Playground**: Interactive GraphQL IDE

## Error Handling

The API includes comprehensive error handling for:
- Authentication failures
- Validation errors
- Database constraint violations
- Authorization checks
- Resource not found errors