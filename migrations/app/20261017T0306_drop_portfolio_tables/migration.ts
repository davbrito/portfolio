#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/55b1bb59521c991c9e4d4c6d2b67906229b16bb500e6ecad522ef9def9012ef6/contract';
import endContract from '../../snapshots/55b1bb59521c991c9e4d4c6d2b67906229b16bb500e6ecad522ef9def9012ef6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/55b1bb59521c991c9e4d4c6d2b67906229b16bb500e6ecad522ef9def9012ef6/contract';
import startContract from '../../snapshots/55b1bb59521c991c9e4d4c6d2b67906229b16bb500e6ecad522ef9def9012ef6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'Experience' }),
      this.dropTable({ schema: 'public', table: 'Proyects' }),
      this.dropTable({ schema: 'public', table: 'Skills' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
