import { PlaygroundShell } from "@/components/playground/playground-shell";
import { ComponentDirectory } from "@/components/playground/component-directory";
import { getComponentCatalog } from "@/lib/component-catalog";

export default function ComponentIndexPage() {
  const catalog = getComponentCatalog();

  return (
    <PlaygroundShell
      title="Component inventory"
      description={`${catalog.sourceCount} installable catalogue sources: ${catalog.componentCount} public components and ${catalog.supportingSourceCount} supporting aliases, tokens, or helpers across ${catalog.familyCount} families. Search by name, export, or description; press / to jump to the field and Enter to open the top match.`}
      breadcrumb={[{ label: "Components" }]}
    >
      <ComponentDirectory catalog={catalog} />
    </PlaygroundShell>
  );
}
