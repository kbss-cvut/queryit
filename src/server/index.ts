import { App } from '@query-it/server/App';
import { DatabaseClient } from '@query-it/server/db/DatabaseClient';

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT) || 3000;
const dbPath = process.env.DB_PATH || './data/query-it.db';

const dbClient = new DatabaseClient(dbPath);
const app = new App(host, port, dbClient);

app.start();

process.on('SIGINT', () => app.stop());
process.on('SIGTERM', () => app.stop());
