import { config } from "dotenv";

config({
  path: ".env.local",
});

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

// Placeholder functions for provider config
export async function listProviderConfigs(userId: string) {
  // Implement logic to retrieve provider configurations for the user
  console.log(`listProviderConfigs called for user: ${userId}`);
  return []; // Replace with actual data
}

export async function getProviderConfig(userId: string, id: string) {
  // Implement logic to retrieve a specific provider configuration
  console.log(`getProviderConfig called for user: ${userId}, id: ${id}`);
  return null; // Replace with actual data
}

export async function createProviderConfig(userId: string, data: any) {
  // Implement logic to create a new provider configuration
  console.log(
    `createProviderConfig called for user: ${userId}, data: ${JSON.stringify(
      data
    )}`
  );
  return {}; // Replace with actual data
}

export async function updateProviderConfig(
  userId: string,
  id: string,
  data: any
) {
  // Implement logic to update a provider configuration
  console.log(
    `updateProviderConfig called for user: ${userId}, id: ${id}, data: ${JSON.stringify(
      data
    )}`
  );
  return {}; // Replace with actual data
}

export async function deleteProviderConfig(userId: string, id: string) {
  // Implement logic to delete a provider configuration
  console.log(`deleteProviderConfig called for user: ${userId}, id: ${id}`);
  return true; // Replace with actual data
}

export async function cloneProviderConfig(
  userId: string,
  sourceId: string,
  newName: string
) {
  // Implement logic to clone a provider configuration
  console.log(
    `cloneProviderConfig called for user: ${userId}, sourceId: ${sourceId}, newName: ${newName}`
  );
  return {}; // Replace with actual data
}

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
