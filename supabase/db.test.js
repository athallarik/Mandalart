// @vitest-environment node
// Runs the real migrations against an in-memory Postgres (PGlite) with a minimal
// stand-in for Supabase's `auth` schema, then checks constraints, RPCs and RLS.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, describe, expect, test } from 'vitest'

const A = '00000000-0000-0000-0000-00000000000a'
const B = '00000000-0000-0000-0000-00000000000b'
let db

const authStub = `
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to authenticated, anon;
  grant execute on function auth.uid() to authenticated, anon;
`

async function as(user, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${user}', false);`)
  try { return await fn() } finally { await db.exec('reset role;') }
}
const q = (sql, params) => db.query(sql, params)

beforeAll(async () => {
  db = new PGlite()
  await db.exec(authStub)
  const dir = join(import.meta.dirname, 'migrations')
  for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(join(dir, f), 'utf8'))
  await db.exec(`insert into auth.users (id) values ('${A}'), ('${B}');`)
})

async function makeTree(user) {
  return as(user, async () => {
    const m = (await q(`insert into mandalarts (goal, period_start, period_end) values ('Goal', '2026-12-14', '2027-12-13') returning id`)).rows[0].id
    const asp = (await q(`insert into aspects (mandalart_id, position, title) values ($1, 0, 'Skill') returning id`, [m])).rows[0].id
    const act = (await q(`select (create_action($1, 0, 'Belajar', 'numeric', 'menit', 10, '2026-12-14')).id as id`, [asp])).rows[0].id
    return { m, asp, act }
  })
}

describe('schema & rpc', () => {
  test('signup trigger creates a profile with the Jakarta timezone', async () => {
    const r = await q(`select timezone from profiles where id = $1`, [A])
    expect(r.rows[0].timezone).toBe('Asia/Jakarta')
  })

  test('create_action writes the initial target history', async () => {
    const { act } = await makeTree(A)
    const h = await q(`select target, reason, effective_from::text from target_history where action_id = $1`, [act])
    expect(h.rows).toEqual([{ target: '10', reason: 'initial', effective_from: '2026-12-14' }])
  })

  test('numeric action without a target is rejected', async () => {
    const { asp } = await as(A, async () => ({ asp: (await q(`select id from aspects limit 1`)).rows[0].id }))
    await expect(as(A, () => q(`select create_action($1, 1, 'x', 'numeric', 'menit', null, '2026-12-14')`, [asp]))).rejects.toThrow()
  })

  test('only one active mandalart per user', async () => {
    await expect(as(A, () => q(`insert into mandalarts (goal, period_start, period_end) values ('G2', '2026-12-14', '2027-12-13')`))).rejects.toThrow()
  })

  test('one log per action per day: upsert keeps the last value', async () => {
    const act = await as(A, async () => (await q(`select id from actions limit 1`)).rows[0].id)
    await as(A, async () => {
      for (const v of [5, 8, 12]) {
        await q(`insert into logs (action_id, log_date, value) values ($1, '2026-12-14', $2)
                 on conflict (action_id, log_date) do update set value = excluded.value`, [act, v])
      }
    })
    const r = await q(`select value from logs where action_id = $1`, [act])
    expect(r.rows).toEqual([{ value: '12' }])
  })

  test('set_target updates current target, history and resolves a pending suggestion', async () => {
    const act = await as(A, async () => (await q(`select id from actions limit 1`)).rows[0].id)
    await as(A, async () => {
      await q(`insert into suggestions (action_id, kind, from_target, to_target) values ($1, 'up', 10, 12)`, [act])
      await q(`select set_target($1, 12, 'suggest_up', '2026-12-15')`, [act])
    })
    expect((await q(`select current_target from actions where id = $1`, [act])).rows[0].current_target).toBe('12')
    expect((await q(`select count(*)::int as n from target_history where action_id = $1`, [act])).rows[0].n).toBe(2)
    expect((await q(`select resolved from suggestions where action_id = $1`, [act])).rows[0].resolved).toBe('accepted')
  })

  test('archive_mandalart frees the active slot', async () => {
    const m = await as(A, async () => (await q(`select id from mandalarts where status = 'active'`)).rows[0].id)
    await as(A, () => q(`select archive_mandalart($1)`, [m]))
    expect((await q(`select status from mandalarts where id = $1`, [m])).rows[0].status).toBe('archived')
  })
})

describe('row level security', () => {
  test("user B cannot read, change or attach to user A's data", async () => {
    const a = await makeTree(A)
    await as(B, async () => {
      expect((await q(`select * from mandalarts where id = $1`, [a.m])).rows).toHaveLength(0)
      expect((await q(`select * from actions where id = $1`, [a.act])).rows).toHaveLength(0)
      expect((await q(`update actions set title = 'hacked' where id = $1 returning id`, [a.act])).rows).toHaveLength(0)
      await expect(q(`insert into logs (action_id, log_date, value) values ($1, '2026-12-14', 1)`, [a.act])).rejects.toThrow()
      await expect(q(`insert into aspects (mandalart_id, position, title) values ($1, 1, 'x')`, [a.m])).rejects.toThrow()
      await expect(q(`select set_target($1, 99, 'manual', '2026-12-15')`, [a.act])).rejects.toThrow()
    })
    expect((await q(`select title from actions where id = $1`, [a.act])).rows[0].title).toBe('Belajar')
  })
})
