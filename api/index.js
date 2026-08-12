// Vercel serverless entry point: wraps the Express app (which never calls .listen() itself)
// so every request under /api/* (see vercel.json rewrites) is handled by this one function.
import app from '../server/src/app.js';

export default app;
