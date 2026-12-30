/** Base URL of the Operaton instance the harness drives. */
export const BASE_URL = process.env.OPERATON_BASE_URL ?? "http://localhost:8090";

/** GET a JSON resource from the engine REST API. */
export async function get(path) {
  const res = await fetch(new URL(path, BASE_URL));
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
}
