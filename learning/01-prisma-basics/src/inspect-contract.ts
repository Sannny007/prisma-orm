import { contract, db } from '../../../prisma/db.js';

function main() {
  const models = contract.domain.namespaces.public.models;
  const tables = contract.storage.namespaces.public.entries.table;

  for (const [modelName, model] of Object.entries(models)) {
    const table = tables[modelName as keyof typeof tables];
    const fields = Object.keys(model.fields);
    const relations = Object.keys(model.relations);
    const primaryKey = table.primaryKey?.columns ?? [];
    const uniques = table.uniques.map((u) => u.columns);

    console.log({
      model: modelName,
      fields,
      relations,
      primaryKey,
      uniques,
    });
  }
}

try {
  main();
} finally {
  await db.close();
}
