import { listCatalogEntity } from '@datadog/action-catalog/dd/softwarecatalog';

/** One part of the app, as recorded in Datadog's Software Catalog. */
export type CatalogEntry = {
    name: string;
    title: string;
    description: string;
    /** Null when nobody has claimed it. */
    owner: string | null;
    /** Names of the entries this one needs in order to work. */
    dependsOn: string[];
};

const text = (value: unknown) =>
    typeof value === 'string' ? value.trim().slice(0, 500) : '';

/** Reads the demo store's entries. It never changes the Catalog. */
export async function getOwnership(): Promise<CatalogEntry[]> {
    const { data = [], included = [] } = await listCatalogEntity({
        inputs: { filter_kind: 'service', include: 'schema', page_limit: 100 },
    });

    return data
        .map(({ attributes, relationships }) => {
            const schemaId = relationships?.schema?.data?.id;
            const item = included.find(({ type, id }) => type === 'schema' && id === schemaId);
            const schema = item?.type === 'schema' ? item.attributes?.schema : undefined;
            const needs = schema?.kind === 'service' ? schema.spec?.dependsOn : undefined;
            return {
                name: text(attributes?.name),
                title: text(attributes?.displayName) || text(attributes?.name),
                description: text(attributes?.description),
                owner: text(attributes?.owner) || null,
                // References look like "service:name", sometimes with a namespace before the name.
                dependsOn: (needs ?? []).map((ref) => text(ref).replace(/^.*[:/]/, '')),
            };
        })
        .filter(({ name }) => name.startsWith('demo-store-'));
}
