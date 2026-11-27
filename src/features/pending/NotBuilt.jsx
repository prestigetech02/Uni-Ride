import { EmptyState, PageHeader } from "../../components/ui";

// Placeholder so every route already exists. Replace it with the real screen, then remove its line from screens.js.
export default function NotBuilt({ title, node }) {
  return (
    <div className="p-6">
      <PageHeader title={title} />
      <EmptyState title="This screen is not built yet" message={`Figma frame ${node} in the CFluxShuttle file.`} />
    </div>
  );
}
