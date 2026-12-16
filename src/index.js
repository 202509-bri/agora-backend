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
    listen: { port: Number(process.env.PORT) || env.port || 4000, host: '0.0.0.0' },
    context: async ({ req }) => ({ req }),
  });

  console.log(`Servidor GraphQL listo en ${url}`);
}

startServer();
