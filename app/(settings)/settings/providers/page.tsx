import { ProviderList } from "@/components/providers/ProviderList";

export const metadata = {
  title: "AI Provider Settings",
  description: "Manage your AI provider configurations",
};

export default function ProvidersSettingsPage() {
  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">AI Provider Settings</h1>
          <p className="text-muted-foreground mt-2">
            Manage your AI provider configurations, API keys, and settings.
          </p>
        </div>

        <div className="bg-card rounded-lg border p-6">
          <ProviderList />
        </div>
      </div>
    </div>
  );
}