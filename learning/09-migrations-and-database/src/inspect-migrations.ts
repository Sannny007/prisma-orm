import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { contract, db } from '../../../prisma/db.js';

interface DbRef {
  formatVersion: number;
  hash: string;
  invariants: unknown[];
}

function main() {
  const refPath = resolve(process.cwd(), 'migrations/app/refs/db.json');
  const dbRef = JSON.parse(readFileSync(refPath, 'utf8')) as DbRef;

  console.log({
    contractStorageHash: contract.storage.storageHash,
    dbRefHash: dbRef.hash,
    matchesDbRef: contract.storage.storageHash === dbRef.hash,
    executionHash: contract.execution.executionHash,
    profileHash: contract.profileHash,
  });
}

try {
  main();
} finally {
  await db.close();
}
