#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/16bf87671e16a58160b108880eef3a7a6ba79e534caae8831d3f7af8b0593cb6/contract';
import startContract from '../../snapshots/16bf87671e16a58160b108880eef3a7a6ba79e534caae8831d3f7af8b0593cb6/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e656afc8888ed0034a09c98fbd74286b3ae79446065584be07999d2a2adcc3cb/contract';
import endContract from '../../snapshots/e656afc8888ed0034a09c98fbd74286b3ae79446065584be07999d2a2adcc3cb/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_supabaseAuthId_key',
        columns: ['supabaseAuthId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
