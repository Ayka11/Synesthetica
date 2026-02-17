import { createRequestHandler } from 'react-router-hono-server';

// Create the request handler for React Router
const requestHandler = createRequestHandler({
  buildDirectory: './build/server',
});

// Export the handler for various platforms
export default requestHandler;
