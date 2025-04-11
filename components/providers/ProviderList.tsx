'use client';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ProviderForm } from "./ProviderForm";

export type Provider = {
  id: string;
  name: string;
  providerType: 'openai' | 'anthropic' | 'google';
  config?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export function ProviderList() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);

  async function fetchProviders() {
    try {
      const response = await fetch('/api/ai-providers', {
        headers: {
          'x-user-id': 'test-user' // TODO: Replace with actual user ID from auth system
        }
      });
      if (!response.ok) throw new Error('Failed to fetch providers');
      const data = await response.json();
      setProviders(data);
    } catch (error) {
      toast.error('Failed to load providers');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(provider: Provider) {
    try {
      const response = await fetch(`/api/ai-providers/${provider.id}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': 'test-user' // TODO: Replace with actual user ID from auth system
        }
      });
      if (!response.ok) throw new Error('Failed to delete provider');
      toast.success('Provider deleted successfully');
      fetchProviders();
    } catch (error) {
      toast.error('Failed to delete provider');
    }
  }

  async function handleClone(provider: Provider, newName: string) {
    try {
      const response = await fetch(`/api/ai-providers/${provider.id}/clone`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'test-user' // TODO: Replace with actual user ID from auth system
        },
        body: JSON.stringify({ newName }),
      });
      if (!response.ok) throw new Error('Failed to clone provider');
      toast.success('Provider cloned successfully');
      fetchProviders();
    } catch (error) {
      toast.error('Failed to clone provider');
    }
  }

  // Fetch providers on mount
  useEffect(() => {
    fetchProviders();
  }, []);

  if (loading) {
    return <div>Loading providers...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">AI Providers</h2>
        <Button onClick={() => setShowAddForm(true)}>Add Provider</Button>
      </div>

      <div className="grid gap-4">
        {providers.map((provider) => (
          <Card key={provider.id} className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold">{provider.name}</h3>
                <p className="text-sm text-gray-500">{provider.providerType}</p>
              </div>
              <div className="space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedProvider(provider);
                    setShowEditForm(true);
                  }}
                >
                  Edit
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">Delete</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Provider</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete {provider.name}? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(provider)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline">Clone</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clone Provider</AlertDialogTitle>
                      <AlertDialogDescription>
                        Enter a new name for the cloned provider:
                        <input
                          type="text"
                          className="mt-2 w-full border rounded p-2"
                          placeholder={`${provider.name} (Copy)`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const input = e.currentTarget;
                              handleClone(provider, input.value);
                              input.value = '';
                            }
                          }}
                        />
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(e) => {
                          const input = e.currentTarget.closest('div')?.querySelector('input');
                          if (input) {
                            handleClone(provider, input.value);
                            input.value = '';
                          }
                        }}
                      >
                        Clone
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ProviderForm
        open={showAddForm}
        onOpenChange={setShowAddForm}
        onSuccess={() => {
          setShowAddForm(false);
          fetchProviders();
        }}
      />

      <ProviderForm
        open={showEditForm}
        onOpenChange={setShowEditForm}
        provider={selectedProvider}
        onSuccess={() => {
          setShowEditForm(false);
          setSelectedProvider(null);
          fetchProviders();
        }}
      />
    </div>
  );
}