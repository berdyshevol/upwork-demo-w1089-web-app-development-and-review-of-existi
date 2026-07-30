import { Dashboard } from "@/components/dashboard";
import { projects, specSections, submittals } from "@/lib/data";

export default function HomePage() {
  return (
    <Dashboard projects={projects} specSections={specSections} submittals={submittals} />
  );
}
