#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/16bf87671e16a58160b108880eef3a7a6ba79e534caae8831d3f7af8b0593cb6/contract';
import endContract from '../../snapshots/16bf87671e16a58160b108880eef3a7a6ba79e534caae8831d3f7af8b0593cb6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/221287aa436753c13fae7d1a9470bff68f6da37a88b2d6b0f2d7f67062fbc30c/contract';
import startContract from '../../snapshots/221287aa436753c13fae7d1a9470bff68f6da37a88b2d6b0f2d7f67062fbc30c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'supabaseAuthId',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
