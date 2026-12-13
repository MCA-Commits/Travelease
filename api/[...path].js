import { handleApiRequest } from '../server/app.js';

export default async function handler(req, res) {
  await handleApiRequest(req, res);
}
