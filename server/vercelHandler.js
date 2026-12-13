import { handleApiRequest } from './app.js';

export function handleVercelRequest(req, res) {
  return handleApiRequest(req, res);
}
