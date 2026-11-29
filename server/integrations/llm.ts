export type Role = "system" | "user" | "assistant" | "tool" | "function";
export type TextContent = { type: "text"; text: string };
export type ImageContent = { type: "image_url"; image_url: { url: string; detail?: "auto" | "low" | "high" } };
export type FileContent = { type: "file_url"; file_url: { url: string; mime_type?: string } };
export type MessageContent = string | TextContent | ImageContent | FileContent;
export type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };
export type Message = {
  role: Role;
  content: MessageContent | MessageContent[];
  name?: string;
  tool_call_id?: string;
  tool_calls?: ToolCall[];
};
export type Tool = { type: "function"; function: { name: string; description?: string; parameters?: Record<string, unknown> } };
export type ToolChoicePrimitive = "none" | "auto" | "required";
export type ToolChoiceByName = { name: string };
export type ToolChoiceExplicit = { type: "function"; function: { name: string } };
export type ToolChoice = ToolChoicePrimitive | ToolChoiceByName | ToolChoiceExplicit;
export type JsonSchema = { name: string; schema: Record<string, unknown>; strict?: boolean };
export type OutputSchema = JsonSchema;
export type ResponseFormat = { type: "text" } | { type: "json_object" } | { type: "json_schema"; json_schema: JsonSchema };
export type InvokeParams = {
  messages: Message[];
  tools?: Tool[];
  toolChoice?: ToolChoice;
  tool_choice?: ToolChoice;
  maxTokens?: number;
  max_tokens?: number;
  outputSchema?: OutputSchema;
  output_schema?: OutputSchema;
  responseFormat?: ResponseFormat;
  response_format?: ResponseFormat;
  model?: string;
  thinking?: Record<string, unknown>;
  reasoning?: Record<string, unknown>;
};
export type InvokeResult = {
  id: string;
  created: number;
  model: string;
  choices: Array<{ index: number; message: { role: Role; content: string | Array<TextContent | ImageContent | FileContent> | null; tool_calls?: ToolCall[] }; finish_reason: string | null }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
};
export type ModelInfo = { id: string; object?: string; created?: number; owned_by?: string };
export type ModelsResponse = { object: string; data: ModelInfo[] };

export function insightsLLMModel(): string {
  const model = process.env.INSIGHTS_LLM_MODEL?.trim() ?? "";
  if (!model) throw new Error("INSIGHTS_LLM_MODEL is not configured.");
  return model;
}

function providerConfig() {
  const base = process.env.LLM_API_BASE_URL?.trim();
  const key = process.env.LLM_API_KEY?.trim();
  if (!base) throw new Error("LLM_API_BASE_URL is not configured.");
  if (!key) throw new Error("LLM_API_KEY is not configured.");
  let url: URL;
  try { url = new URL(base); } catch { throw new Error("LLM_API_BASE_URL must be a valid HTTPS URL."); }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    throw new Error("LLM_API_BASE_URL must be HTTPS with no credentials, query, or fragment.");
  }
  // Accept both https://provider.example and a versioned base such as /v1.
  url.pathname = url.pathname.replace(/\/+$/, "");
  if (!url.pathname || url.pathname === "/") url.pathname = "/v1";
  return { base: url.toString().replace(/\/$/, ""), key };
}

function normalizeMessage(message: Message) {
  const parts = Array.isArray(message.content) ? message.content : [message.content];
  const content = message.role === "tool" || message.role === "function"
    ? parts.map(part => typeof part === "string" ? part : JSON.stringify(part)).join("\n")
    : parts.length === 1 && (typeof parts[0] === "string" || parts[0].type === "text")
      ? typeof parts[0] === "string" ? parts[0] : parts[0].text
      : parts.map(part => typeof part === "string" ? { type: "text", text: part } : part);
  return { ...message, content };
}

function responseFormat(params: InvokeParams): ResponseFormat | undefined {
  const explicit = params.response_format ?? params.responseFormat;
  const schema = params.output_schema ?? params.outputSchema;
  const format = explicit ?? (schema ? { type: "json_schema" as const, json_schema: schema } : undefined);
  if (format?.type === "json_schema" && (!format.json_schema?.name || !format.json_schema.schema)) {
    throw new Error("JSON schema response format requires a name and schema.");
  }
  return format;
}

async function providerRequest(path: string, payload?: Record<string, unknown>): Promise<unknown> {
  const { base, key } = providerConfig();
  // No implicit retries for billable calls. Redirects are forbidden to avoid leaking credentials.
  const response = await fetch(`${base}/${path}`, {
    method: payload ? "POST" : "GET",
    headers: { authorization: `Bearer ${key}`, ...(payload ? { "content-type": "application/json" } : {}) },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  // Never copy a provider error body into logs, database receipts, or client responses.
  if (!response.ok) throw new Error(`LLM provider request failed (HTTP ${response.status}).`);
  return response.json();
}

export async function invokeLLM(params: InvokeParams): Promise<InvokeResult> {
  const model = params.model?.trim() || insightsLLMModel();
  const toolChoice = params.tool_choice ?? params.toolChoice;
  if (toolChoice === "required" && !params.tools?.length) throw new Error("Required tool choice needs at least one tool.");
  const maxTokens = params.max_tokens ?? params.maxTokens;
  if (maxTokens !== undefined && (!Number.isInteger(maxTokens) || maxTokens <= 0)) throw new Error("max_tokens must be a positive integer.");
  const format = responseFormat(params);
  const payload: Record<string, unknown> = { model, messages: params.messages.map(normalizeMessage) };
  if (params.tools?.length) payload.tools = params.tools;
  if (toolChoice) payload.tool_choice = typeof toolChoice === "object" && "name" in toolChoice
    ? { type: "function", function: { name: toolChoice.name } } : toolChoice;
  if (maxTokens !== undefined) payload.max_tokens = maxTokens;
  if (format) payload.response_format = format;
  // Optional provider extensions are forwarded only when explicitly requested.
  if (params.reasoning) payload.reasoning = params.reasoning;
  if (params.thinking) payload.thinking = params.thinking;
  const result = await providerRequest("chat/completions", payload) as InvokeResult;
  if (!result || !Array.isArray(result.choices)) throw new Error("LLM provider returned an invalid completion response.");
  return result;
}

export async function listLLMModels(): Promise<ModelsResponse> {
  const result = await providerRequest("models") as ModelsResponse;
  if (!result || !Array.isArray(result.data) || result.data.some(model => !model || typeof model.id !== "string")) {
    throw new Error("LLM provider returned an invalid model list.");
  }
  return result;
}
