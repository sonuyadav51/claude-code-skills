---
name: safe-db-migration
description: Use when the user is writing, planning or reviewing a database migration, especially on large or busy tables, renames, column type changes, data backfills or anything that drops data. Produces a step-by-step plan with lock risk, batching, rollback and deploy order.
---
# Safe database migration

Plan schema and data changes so they do not lock production, lose data, or break the running code during deploy. The core idea: every deploy must work with both the old and the new code running at the same time, and every destructive step happens last, after a backup.

## Steps

1. **Gather facts.**
   - Database engine and version (MySQL/MariaDB, PostgreSQL, SQLite), since lock behaviour differs a lot.
   - Row count and size of each table touched, and how hot it is (writes per second).
   - The migration tool (Laravel, Rails, Prisma, Knex, Alembic, raw SQL) and how deploys run (migrate before or after new code starts).
2. **Classify each operation.**
   - Usually safe: create table, add nullable column with no default, add column with a constant default on engines that do it as metadata only, create index concurrently / online.
   - Risky on big tables: add index without the online/concurrent option, change column type, add NOT NULL to an existing column, add a foreign key, rename a column or table that code uses, drop anything.
   - Check engine docs for the exact version when unsure, and say so in the plan.
3. **Avoid long locks.**
   - PostgreSQL: `CREATE INDEX CONCURRENTLY` (outside a transaction), add `NOT NULL` via a `CHECK ... NOT VALID` constraint then `VALIDATE`, add foreign keys `NOT VALID` then validate, set a `lock_timeout` so a blocked migration fails fast instead of queueing every query behind it.
   - MySQL: `ALGORITHM=INPLACE, LOCK=NONE` where supported, or an online schema change tool for big tables.
   - Split one big migration into small ones, each with a single risky step.
4. **Backfill in batches.**
   - Never `UPDATE big_table SET ...` in one statement. Loop over the primary key in batches (for example 1,000 to 10,000 rows), commit each batch, sleep briefly, and make it resumable.
   - Run backfills as a job or command, not inside the schema migration.
   - Make it idempotent: only touch rows still needing the change.
5. **Expand, then contract, for renames and type changes.**
   1. Expand: add the new column or table.
   2. Write to both old and new in code.
   3. Backfill old rows into new.
   4. Switch reads to new. Verify.
   5. Stop writing old.
   6. Contract: drop the old column in a later deploy, after a backup.
6. **Order deploys with code.**
   - Additive schema changes deploy before the code that uses them.
   - Removing a column: first deploy code that no longer reads or writes it (and remove it from ORM caches or `$fillable`/selects), then drop it in a later release.
   - Never ship a migration and the code that depends on it in a way where either can run without the other and fail.
7. **Write a real down step.** It should undo the up step without data loss where possible. If a step cannot be reversed (dropping a column with data), say so explicitly and make the rollback plan "restore from backup" with tested steps.
8. **Back up before destructive changes.** Take and verify a backup, or copy the affected table/column (`CREATE TABLE x_backup AS SELECT ...`) before drops, type narrowing or mass deletes. Note how long the copy is kept.
9. **Rehearse.** Run on a copy of production data or a staging snapshot of similar size. Time it. Watch for lock waits and replication lag.
10. **Monitor during the run.** Know the abort command, watch error rates, slow queries and replica lag, and have someone available.

## Output

```
## Migration plan: <change>
Engine: <db + version>   Tables: <name (rows, size)>

| Step | Release | What | Lock risk | Duration est. | Rollback |
|------|---------|------|-----------|---------------|----------|
| 1 | R1 | Add column orders.status_v2 (nullable) | Low, metadata only | seconds | Drop column |
| 2 | R1 | Code writes both columns | - | - | Revert code |
| 3 | job | Backfill in 5k batches | Row locks per batch | ~40 min | Re-run safe |

Backup: <what, when, where>
Abort plan: <how to stop safely mid-way>
Checks after each step: <queries or metrics>
```

When reviewing an existing migration, list issues first (file:line, risk, fix), then the corrected plan.

## Example

> "Rename `users.fullname` to `users.name` on a 20M row Postgres table."

Do not use `RENAME COLUMN` while old code is still running, because it breaks every query using `fullname` during the deploy. Plan: R1 add `name` nullable, code writes both; job backfills `name = fullname` in 10k batches where `name IS NULL`; R2 code reads `name`, still writes both; R3 code stops writing `fullname`; R4 back up the column, then drop `fullname`. Down steps: R1 down drops `name`; R4 has no data-preserving down, restore from the column backup.

## Notes / pitfalls

- A default value on a new column can rewrite the whole table on some engine versions. Check yours.
- Laravel's `->change()` and some ORMs can recreate columns and silently drop defaults or comments. Read the generated SQL (`--pretend` or equivalent).
- Wrapping a concurrent index build in a transaction makes it fail. Many tools wrap migrations by default, so turn it off for that file.
- Foreign keys and unique indexes added to dirty data will fail. Check for violations first with a query.
- Enum changes are schema changes. Treat them like column type changes.
- Time estimates from a small dev database are meaningless. Measure on realistic data.
