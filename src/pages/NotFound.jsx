import { Button, PageHeader } from "../components/ui.jsx";

export default function NotFound() {
  return (
    <PageHeader idx="404" label="Not found" title="This page doesn't exist." deck="It may have moved when the site was rebuilt. Everything is still a click away.">
      <div className="nf-actions">
        <Button href="/">Back to home</Button>
        <Button href="/work" variant="ghost">See the work</Button>
      </div>
    </PageHeader>
  );
}
