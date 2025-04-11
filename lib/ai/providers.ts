import { config } from "dotenv";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { provider, type Provider } from "../db/schema";

config({
  path: ".env.local",
});

// biome-ignore lint: Forbidden non-null assertion.
const client = postgres(process.env.POSTGRES_URL!);
const db = drizzle(client);

export async function listProviderConfigs(
  userId: string
): Promise<Array<Provider>> {
  try {
    return await db
      .select()
      .from(provider)
      .where(eq(provider.userId, userId))
      .orderBy(provider.createdAt);
  } catch (error) {
    console.error("Failed to list provider configs from database");
    throw error;
  }
}

export async function getProviderConfig(
  userId: string,
  id: string
): Promise<Provider | undefined> {
  try {
    const [selectedProvider] = await db
      .select()
      .from(provider)
      .where(and(eq(provider.id, id), eq(provider.userId, userId)));
    return selectedProvider;
  } catch (error) {
    console.error("Failed to get provider config from database");
    throw error;
  }
}

export async function createProviderConfig(
  userId: string,
  data: {
    name: string;
    providerType: "openai" | "anthropic" | "google";
    apiKey: string;
    config?: any;
  }
) {
  try {
    // encrypt API key
    const encryptedApiKey = await encryptData(data.apiKey);

    const [newProvider] = await db
      .insert(provider)
      .values({
        userId: randomUUID(),
        name: data.name,
        providerType: data.providerType,
        encryptedApiKey,
        config: data.config,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return newProvider;
  } catch (error) {
    console.error("Failed to create provider config in database");
    throw error;
  }
}

export async function updateProviderConfig(
  userId: string,
  id: string,
  data: Partial<{
    name: string;
    providerType: "openai" | "anthropic" | "google";
    encryptedApiKey?: string;
    apiKey?: string;
    config: any;
  }>
) {
  try {
    // handle apiKey safely
    const { apiKey, encryptedApiKey, ...rest } = data;
    const providerData = {
      ...rest,
      ...(apiKey && { encryptedApiKey: await encryptData(apiKey) }),
    };

    const [updatedProvider] = await db
      .update(provider)
      .set({ ...providerData, updatedAt: new Date() })
      .where(and(eq(provider.id, id), eq(provider.userId, userId)))
      .returning();
    return updatedProvider;
  } catch (error) {
    console.error("Failed to update provider config in database");
    throw error;
  }
}

export async function deleteProviderConfig(
  userId: string,
  id: string
): Promise<boolean> {
  try {
    const result = await db
      .delete(provider)
      .where(and(eq(provider.id, id), eq(provider.userId, userId)));
    return result.length > 0;
  } catch (error) {
    console.error("Failed to delete provider config from database");
    throw error;
  }
}

export async function cloneProviderConfig(
  userId: string,
  sourceId: string,
  newName: string
): Promise<Provider | undefined> {
  try {
    const [sourceProvider] = await db
      .select()
      .from(provider)
      .where(and(eq(provider.id, sourceId), eq(provider.userId, userId)));

    if (!sourceProvider) {
      throw new Error("Source provider config not found");
    }

    const [newProvider] = await db
      .insert(provider)
      .values({
        userId,
        name: newName,
        providerType: sourceProvider.providerType,
        encryptedApiKey: sourceProvider.encryptedApiKey,
        config: sourceProvider.config,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newProvider;
  } catch (error) {
    console.error("Failed to clone provider config in database");
    throw error;
  }
}

import {
  customProvider,
  extractReasoningMiddleware,
  wrapLanguageModel,
} from "ai";
import { openai } from "@ai-sdk/openai";
import { isTestEnvironment } from "../constants";
import {
  artifactModel,
  chatModel,
  reasoningModel,
  titleModel,
} from "./models.test";
import { encryptData } from "../cipher";
import { randomUUID } from "crypto";

export const myProvider = isTestEnvironment
  ? customProvider({
      languageModels: {
        "chat-model": chatModel,
        "chat-model-reasoning": reasoningModel,
        "title-model": titleModel,
        "artifact-model": artifactModel,
      },
    })
  : customProvider({
      languageModels: {
        "chat-model": openai("gpt-4o-mini"),
        "chat-model-reasoning": wrapLanguageModel({
          model: openai("gpt-4o-mini"),
          middleware: extractReasoningMiddleware({ tagName: "think" }),
        }),
        "title-model": openai("gpt-4o-mini"),
        "artifact-model": openai("gpt-4o-mini"),
      },
      imageModels: {
        "image-model": openai.image("gpt-4o-mini"),
      },
    });
