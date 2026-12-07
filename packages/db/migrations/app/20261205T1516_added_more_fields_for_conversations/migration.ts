#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6a9a9318d15dd6e7c560c74662f8727a4565dcb0b3e478e12189540307910390/contract';
import endContract from '../../snapshots/6a9a9318d15dd6e7c560c74662f8727a4565dcb0b3e478e12189540307910390/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e656afc8888ed0034a09c98fbd74286b3ae79446065584be07999d2a2adcc3cb/contract';
import startContract from '../../snapshots/e656afc8888ed0034a09c98fbd74286b3ae79446065584be07999d2a2adcc3cb/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Conversation',
        column: col('createdAt', 'timestamptz(3)', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Message',
        column: col('followUps', 'json', { codecRef: { codecId: 'pg/json@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Message',
        column: col('sources', 'json', { codecRef: { codecId: 'pg/json@1' } }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Conversation',
        column: 'updatedAt',
        type: 'timestamptz(3)',
        temporaryDefault: sql`'epoch'`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'Conversation',
        index: 'Conversation_userId_updatedAt_idx_42f5280d',
        columns: ['userId', 'updatedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_conversationId_id_idx_43aff5d1',
        columns: ['conversationId', 'id'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
