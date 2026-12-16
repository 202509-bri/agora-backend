// Ejemplo de cómo debe verse tu conexión y arranque en src/index.js:
import mongoose from 'mongoose';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agora_db';
const PORT = Number(process.env.PORT) || 4000;

await mongoose.connect(MONGODB_URI);

const { url } = await startStandaloneServer(server, {
  listen: { port: PORT, host: '0.0.0.0' },
  // ... aquí deja tu context igual como ya lo tienes
});
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { typeDefs } from './graphql/typeDefs.js';
import { resolvers } from './graphql/resolvers.js';

async function startServer() {
  await connectDB();

  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  const { url } = await startStandaloneServer(server, {
    listen: { port: env.port || 4000 },
    context: async ({ req }) => ({ req }),
  });

  console.log(`Servidor GraphQL listo en ${url}`);
}

startServer();