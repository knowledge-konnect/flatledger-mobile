import { text } from '@/en';
import { deleteToken, readToken, saveToken } from '@/api/token';
import { clearSaved, getSaved, save } from '@/saved';

const server = process.env.EXPO_PUBLIC_API_URL ?? 'https://flatledger-api.onrender.com';

// The API said no, with a message for the person
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code = '',
  ) {
    super(message);
  }
}

// No answer: the internet is off, or the server is still waking up
export class ConnectionError extends Error {}

export type Session = {
  accessToken: string;
  societyPublicId: string;
  role: string;
  forcePasswordChange: boolean;
};

let session: Session | undefined;
export const society = () => session?.societyPublicId ?? '';
export const canEdit = () => !!session && session.role !== 'viewer'; // a viewer can only see

let loggedOut = () => {};
export const onLoggedOut = (listener: () => void) => {
  loggedOut = listener;
};

const waitingListeners = new Set<(waiting: boolean) => void>();
const showWaiting = (waiting: boolean) => waitingListeners.forEach((listener) => listener(waiting));
export const onWaiting = (listener: (waiting: boolean) => void) => {
  waitingListeners.add(listener);
  return () => void waitingListeners.delete(listener);
};

const wait = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));

// patient: sending it twice does no harm, so it can be tried again. file: the answer is a file, not JSON.
type Request = { method?: string; body?: unknown; headers?: Record<string, string>; patient?: boolean; file?: boolean };

async function sendOnce(path: string, { method = 'GET', body, headers, file }: Request) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 90_000);
  try {
    const answer = await fetch(server + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Client': 'mobile',
        ...(session && { Authorization: `Bearer ${session.accessToken}` }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: stop.signal,
    });
    if (file && answer.ok) return { status: answer.status, json: { data: new Uint8Array(await answer.arrayBuffer()) } };
    const words = await answer.text();
    if (answer.status >= 502 && answer.status <= 504) throw new ConnectionError();
    return { status: answer.status, json: words ? JSON.parse(words) : {} };
  } catch {
    throw new ConnectionError();
  } finally {
    clearTimeout(timer);
  }
}

// The server sleeps when nobody uses it and needs up to a minute to wake. So this tries again for
// 90 seconds. Use it only where sending the same thing twice does no harm.
async function sendPatiently(path: string, request: Request = {}) {
  const started = Date.now();
  const slow = setTimeout(() => showWaiting(true), 5000);
  try {
    while (true) {
      try {
        const answer = await sendOnce(path, request);
        if (answer.status !== 429 || Date.now() - started > 90_000) return answer; // 429: too many requests in one minute
      } catch (error) {
        if (Date.now() - started > 90_000) throw error;
      }
      await wait(3);
    }
  } finally {
    clearTimeout(slow);
    showWaiting(false);
  }
}

function read<T>({ status, json }: { status: number; json: any }): T {
  if (status < 400) return json.data as T;
  const message = json.code === 'PLAN_ENDED' ? text.planEnded : (json.errors?.[0]?.messages?.[0] ?? json.message ?? '');
  throw new ApiError(message, status, json.code);
}

let lastAnswer = 0;

// Wakes the server first, so something that is saved is sent only once
async function send(path: string, request: Request) {
  const isRead = !request.method || request.method === 'GET';
  const patient = isRead || request.patient;
  if (!patient && Date.now() - lastAnswer > 5 * 60_000) await sendPatiently('/health/ready');
  const answer = patient ? await sendPatiently(path, request) : await sendOnce(path, request);
  lastAnswer = Date.now();
  return answer;
}

type LoginAnswer = Session & { refreshToken: string };

async function keep({ refreshToken, ...rest }: LoginAnswer) {
  await saveToken(refreshToken);
  session = rest;
  save('session', { ...rest, accessToken: '' });
  return session;
}

// Opens the app without waiting for the server: the first call gets the access token
export async function resume() {
  session = (await readToken()) ? getSaved<Session>('session') : undefined;
  return session;
}

// POST /auth/login and /auth/register
export const start = async (path: string, body: unknown) => keep(read(await send(`/api${path}`, { method: 'POST', body })));

let renewing: Promise<Session | null> | undefined;

// A new access token from the saved refresh token. Null when the person has to log in.
export function renew(): Promise<Session | null> {
  renewing ??= (async () => {
    const token = await readToken();
    if (!token) return null;
    const answer = await sendPatiently('/api/auth/refresh', { method: 'POST', headers: { 'X-Refresh-Token': token } });
    lastAnswer = Date.now();
    if (answer.status !== 401) return keep(read(answer));
    await forget();
    return null;
  })().finally(() => {
    renewing = undefined;
  });
  return renewing;
}

async function forget() {
  session = undefined;
  clearSaved();
  await deleteToken();
}

// Every other call. The access token ends after 30 minutes, so renew it once and try again.
export async function api<T>(path: string, request: Request = {}): Promise<T> {
  // {society} is filled in here, because after a restart it is known only once renew is done
  const go = () => send(`/api${path.replace('{society}', session!.societyPublicId)}`, request);
  const answer = session?.accessToken ? await go() : undefined;
  if (answer && answer.status !== 401) return read(answer);
  if (await renew()) return read(await go());
  loggedOut();
  throw new ApiError('', 401);
}

// Logs out on this phone at once, even without internet, and tells the server when it can
export async function endSession() {
  const token = await readToken();
  if (token) sendOnce('/api/auth/revoke', { method: 'POST', headers: { 'X-Refresh-Token': token } }).catch(() => {});
  await forget();
}

// For the call that ends other logins: the refresh token shows which one to keep
export async function apiWithToken<T>(path: string, body?: unknown): Promise<T> {
  await renew();
  return api(path, { method: 'POST', body, headers: { 'X-Refresh-Token': (await readToken()) ?? '' } });
}
