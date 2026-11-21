import { env } from '@query-it/server/config/env';
import { createApp } from '@query-it/server/container';

const app = createApp(env);

app.start();

process.on('SIGINT', () => app.stop());
process.on('SIGTERM', () => app.stop());
