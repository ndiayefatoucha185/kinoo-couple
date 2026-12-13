import './env.js';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 16) {
  throw new Error('JWT_SECRET manquant ou trop court (16 caractères minimum).');
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

type AuthedRequest = Request & { userId: string };

function sign(userId: string) {
  return jwt.sign({ sub: userId }, JWT_SECRET!, { expiresIn: '90d' });
}

function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const payload = jwt.verify(token, JWT_SECRET!) as { sub: string };
    (req as AuthedRequest).userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Session expirée, reconnectez-vous.' });
  }
}

const wrap =
  (fn: (req: Request, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function makeCode() {
  return Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
}

app.get('/health', (_req, res) => res.json({ ok: true }));

const registerSchema = z.object({
  name: z.string().trim().min(1).max(40),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(100),
});

app.post('/auth/register', wrap(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Nom, e-mail valide et mot de passe de 8 caractères minimum requis.' });
  const { name, email, password } = parsed.data;
  const exists = await pool.query('select 1 from users where email = $1', [email]);
  if (exists.rowCount) return res.status(409).json({ error: 'Cet e-mail est déjà utilisé.' });
  const hash = await bcrypt.hash(password, 11);
  const { rows } = await pool.query(
    'insert into users (name, email, password_hash) values ($1,$2,$3) returning id',
    [name, email, hash],
  );
  res.status(201).json({ token: sign(rows[0].id) });
}));

app.post('/auth/login', wrap(async (req, res) => {
  const parsed = z.object({ email: z.string().trim().toLowerCase(), password: z.string() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'E-mail et mot de passe requis.' });
  const { rows } = await pool.query('select id, password_hash from users where email = $1', [parsed.data.email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
    return res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' });
  }
  res.json({ token: sign(user.id) });
}));

async function loadProfile(userId: string) {
  const { rows } = await pool.query(
    `select u.id, u.name, u.email, u.couple_id, c.code, c.started_on
       from users u left join couples c on c.id = u.couple_id where u.id = $1`,
    [userId],
  );
  const me = rows[0];
  if (!me) return null;
  let partner: { id: string; name: string } | null = null;
  if (me.couple_id) {
    const p = await pool.query('select id, name from users where couple_id = $1 and id <> $2 limit 1', [me.couple_id, userId]);
    partner = p.rows[0] ?? null;
  }
  return {
    user: { id: me.id, name: me.name, email: me.email },
    couple: me.couple_id ? { code: me.code, startedOn: me.started_on } : null,
    partner,
  };
}

app.get('/me', auth, wrap(async (req, res) => {
  const profile = await loadProfile((req as AuthedRequest).userId);
  if (!profile) return res.status(404).json({ error: 'Compte introuvable.' });
  res.json(profile);
}));

app.post('/couple/create', auth, wrap(async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const parsed = z.object({ startedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'Date invalide.' });
  const current = await pool.query('select couple_id from users where id = $1', [userId]);
  if (current.rows[0]?.couple_id) return res.status(409).json({ error: 'Vous avez déjà un couple.' });
  for (let i = 0; i < 6; i++) {
    try {
      const c = await pool.query(
        'insert into couples (code, started_on) values ($1, coalesce($2::date, current_date)) returning id',
        [makeCode(), parsed.data.startedOn ?? null],
      );
      await pool.query('update users set couple_id = $1 where id = $2', [c.rows[0].id, userId]);
      return res.status(201).json(await loadProfile(userId));
    } catch (e: any) {
      if (e?.code !== '23505') throw e;
    }
  }
  res.status(500).json({ error: 'Impossible de générer un code, réessayez.' });
}));

app.post('/couple/join', auth, wrap(async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const parsed = z.object({ code: z.string().trim().toUpperCase().length(6) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Le code contient 6 caractères.' });
  const me = await pool.query('select couple_id from users where id = $1', [userId]);
  if (me.rows[0]?.couple_id) return res.status(409).json({ error: 'Vous avez déjà un couple.' });
  const couple = await pool.query('select id from couples where code = $1', [parsed.data.code]);
  if (!couple.rowCount) return res.status(404).json({ error: 'Code introuvable.' });
  const members = await pool.query('select count(*)::int as n from users where couple_id = $1', [couple.rows[0].id]);
  if (members.rows[0].n >= 2) return res.status(409).json({ error: 'Ce couple est déjà complet.' });
  await pool.query('update users set couple_id = $1 where id = $2', [couple.rows[0].id, userId]);
  res.json(await loadProfile(userId));
}));

app.get('/home', auth, wrap(async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const profile = await loadProfile(userId);
  if (!profile?.couple) return res.status(409).json({ error: 'Pas encore de couple.' });
  const coupleId = (await pool.query('select couple_id from users where id = $1', [userId])).rows[0].couple_id;
  const days = Math.max(0, Math.floor((Date.now() - new Date(profile.couple.startedOn).getTime()) / 86_400_000));
  const lastThought = await pool.query(
    'select from_user, created_at from thoughts where couple_id = $1 order by created_at desc limit 1',
    [coupleId],
  );
  const moods = await pool.query(
    `select user_id, mood from moods where day = current_date and user_id in (select id from users where couple_id = $1)`,
    [coupleId],
  );
  // Flamme : jours consécutifs où les deux ont envoyé au moins une pensée ou une humeur.
  const flame = await pool.query(
    `with d as (
       select (created_at at time zone 'UTC')::date as day, count(distinct from_user) as n
         from thoughts where couple_id = $1 group by 1 having count(distinct from_user) = 2
     ) select day from d order by day desc limit 365`,
    [coupleId],
  );
  let streak = 0;
  let cursor = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const set = new Set(flame.rows.map((r) => new Date(r.day).toISOString().slice(0, 10)));
  if (!set.has(new Date(cursor).toISOString().slice(0, 10))) cursor -= 86_400_000;
  while (set.has(new Date(cursor).toISOString().slice(0, 10))) {
    streak++;
    cursor -= 86_400_000;
  }
  res.json({
    ...profile,
    daysTogether: days,
    lastThought: lastThought.rows[0] ? { fromMe: lastThought.rows[0].from_user === userId, at: lastThought.rows[0].created_at } : null,
    moods: Object.fromEntries(moods.rows.map((m) => [m.user_id, m.mood])),
    flame: streak,
  });
}));

app.post('/thoughts', auth, wrap(async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const me = await pool.query('select couple_id from users where id = $1', [userId]);
  if (!me.rows[0]?.couple_id) return res.status(409).json({ error: 'Pas encore de couple.' });
  await pool.query('insert into thoughts (couple_id, from_user) values ($1,$2)', [me.rows[0].couple_id, userId]);
  res.status(201).json({ ok: true });
}));

app.put('/mood', auth, wrap(async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const parsed = z.object({ mood: z.string().trim().min(1).max(24) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Humeur invalide.' });
  await pool.query(
    `insert into moods (user_id, day, mood) values ($1, current_date, $2)
     on conflict (user_id, day) do update set mood = excluded.mood`,
    [userId, parsed.data.mood],
  );
  res.json({ ok: true });
}));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur du serveur.' });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`Kinoo Couple – serveur sur le port ${port}`));
