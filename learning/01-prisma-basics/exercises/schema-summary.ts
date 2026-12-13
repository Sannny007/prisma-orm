import { contract, db } from '../../../prisma/db.js';

export interface ModelSummary {
  model: string;
  fields: string[];
  primaryKey: readonly string[];
  uniques: readonly (readonly string[])[];
  relations: Array<{
    name: string;
    targetModel: string;
    cardinality: string;
  }>;
}

export function getSchemaSummary(): ModelSummary[] {
  const models = contract.domain.namespaces.public.models;
  const tables = contract.storage.namespaces.public.entries.table;

  return Object.entries(models).map(([modelName, model]) => {
    const table = tables[modelName as keyof typeof tables];
    const relations = Object.entries(model.relations).map(([name, rel]) => ({
      name,
      targetModel: rel.to.model,
      cardinality: rel.cardinality,
    }));

    return {
      model: modelName,
      fields: Object.keys(model.fields),
      primaryKey: table.primaryKey?.columns ?? [],
      uniques: table.uniques.map((u) => u.columns),
      relations,
    };
  });
}

console.log(JSON.stringify(getSchemaSummary(), null, 2));
await db.close();
