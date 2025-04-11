'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import type { Provider } from "./ProviderList";

interface ProviderFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provider?: Provider | null;
  onSuccess: () => void;
}

export function ProviderForm({ open, onOpenChange, provider, onSuccess }: ProviderFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: provider?.name || "",
    providerType: provider?.providerType || "openai",
    apiKey: "",
    config: provider?.config ? JSON.stringify(provider.config, null, 2) : "",
  });

  const isEditing = !!provider;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isEditing 
        ? `/api/ai-providers/${provider.id}`
        : '/api/ai-providers';
      
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'test-user' // TODO: Replace with actual user ID from auth system
        },
        body: JSON.stringify({
          ...formData,
          config: formData.config ? JSON.parse(formData.config) : undefined,
        }),
      });

      if (!response.ok) throw new Error('Failed to save provider');
      
      toast.success(`Provider ${isEditing ? 'updated' : 'created'} successfully`);
      onSuccess();
    } catch (error) {
      toast.error(`Failed to ${isEditing ? 'update' : 'create'} provider`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit' : 'Add'} Provider</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="providerType">Provider Type</Label>
            <Select
              value={formData.providerType}
              onValueChange={(value) => setFormData({ ...formData, providerType: value as 'openai' | 'anthropic' | 'google' })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a provider type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="anthropic">Anthropic</SelectItem>
                <SelectItem value="google">Google</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="apiKey">API Key</Label>
            <Input
              id="apiKey"
              type="password"
              value={formData.apiKey}
              onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
              required={!isEditing}
              placeholder={isEditing ? "Leave blank to keep existing key" : "Enter API key"}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="config">Additional Configuration (JSON)</Label>
            <Textarea
              id="config"
              value={formData.config}
              onChange={(e) => setFormData({ ...formData, config: e.target.value })}
              placeholder="{ }"
              className="font-mono"
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Provider'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}