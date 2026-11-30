import { createApiApp } from './app';
import type { EnvBindings } from './types';

interface WorkerRuntimeEnv extends EnvBindings {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

const apiApp = createApiApp((c) => c.env as EnvBindings);

export default {
  async fetch(request: Request, env: WorkerRuntimeEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return apiApp.fetch(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
