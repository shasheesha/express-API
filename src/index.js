const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
require('dotenv').config();

const { typeDefs } = require('./schema');
const { resolvers } = require('./resolvers');
const { createContext } = require('./auth');

const prisma = new PrismaClient();

async function startServer() {
  const app = express();
  
  // Create Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: true,
  });

  await server.start();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // API Key middleware for GraphQL endpoint
  app.use('/graphql', (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    if (process.env.API_KEY && apiKey !== process.env.API_KEY) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    next();
  });

  // Apply Apollo GraphQL middleware
  app.use('/graphql', expressMiddleware(server, {
    context: async ({ req }) => createContext(req, prisma),
  }));

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });

  const PORT = process.env.PORT || 4000;
  
  app.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
    console.log(`📊 GraphQL endpoint available at http://localhost:${PORT}/graphql`);
    console.log(`💚 Health check available at http://localhost:${PORT}/health`);
  });
}

startServer().catch((error) => {
  console.error('Error starting server:', error);
  process.exit(1);
});