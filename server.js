import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const ASSETS_DIR = path.join(__dirname, 'src', 'assets');
const INDEX_FILE = path.join(PUBLIC_DIR, 'index.html');
const FB_CONFIG_FILE = path.join(__dirname, 'firebase-applet-config.json');

app.use('/assets', express.static(ASSETS_DIR));
app.get('/firebase-applet-config.json', (_req, res) => {
  res.sendFile(FB_CONFIG_FILE);
});
app.use(express.static(PUBLIC_DIR));

app.get('/', (_req, res) => {
  res.sendFile(INDEX_FILE);
});

app.use((_req, res) => {
  res.sendFile(INDEX_FILE);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
