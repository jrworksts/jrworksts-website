import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { insightsLLMModel, invokeLLM, listLLMModels } from "./llm";

const fetchMock = vi.fn();
const completion = { id: "test", created: 0, model: "portable-editor", choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "{\"ok\":true}" } }] };
beforeEach(() => {
  vi.stubEnv("LLM_API_BASE_URL", "https://provider.example/v1/");
  vi.stubEnv("LLM_API_KEY", "fake-provider-secret");
  vi.stubEnv("INSIGHTS_LLM_MODEL", "portable-editor");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(JSON.stringify(completion), { status: 200 }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

function sentBody(): Record<string, unknown> { return JSON.parse(fetchMock.mock.calls[0][1].body); }

describe("configurable OpenAI-compatible provider (mocked only)", () => {
  it("posts to a versioned HTTPS base with configured model and an independent provider credential", async () => {
    expect(await invokeLLM({ messages: [{ role: "user", content: "test" }] })).toEqual(completion);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith("https://provider.example/v1/chat/completions", expect.objectContaining({ method: "POST", redirect: "error", headers: { authorization: "Bearer fake-provider-secret", "content-type": "application/json" } }));
    expect(sentBody()).toEqual({ model: "portable-editor", messages: [{ role: "user", content: "test" }] });
  });

  it("normalizes text and tool messages and supports camelCase request aliases", async () => {
    await invokeLLM({
      model: "explicit-portable-model",
      messages: [{ role: "system", content: [{ type: "text", text: "system" }] }, { role: "tool", tool_call_id: "call", content: ["result", { type: "text", text: "other" }] }],
      tools: [{ type: "function", function: { name: "lookup" } }], toolChoice: { name: "lookup" }, maxTokens: 400,
      outputSchema: { name: "test", strict: true, schema: { type: "object" } },
    });
    expect(sentBody()).toEqual({
      model: "explicit-portable-model",
      messages: [{ role: "system", content: "system" }, { role: "tool", tool_call_id: "call", content: 'result\n{"type":"text","text":"other"}' }],
      tools: [{ type: "function", function: { name: "lookup" } }], tool_choice: { type: "function", function: { name: "lookup" } }, max_tokens: 400,
      response_format: { type: "json_schema", json_schema: { name: "test", strict: true, schema: { type: "object" } } },
    });
  });

  it("supports snake_case aliases, standard required tool choice, and opt-in provider extensions", async () => {
    await invokeLLM({ messages: [{ role: "user", content: "test" }], tools: [{ type: "function", function: { name: "one" } }, { type: "function", function: { name: "two" } }], tool_choice: "required", max_tokens: 500, response_format: { type: "json_object" }, reasoning: { effort: "low" }, thinking: { type: "disabled" } });
    expect(sentBody()).toEqual(expect.objectContaining({ tool_choice: "required", max_tokens: 500, response_format: { type: "json_object" }, reasoning: { effort: "low" }, thinking: { type: "disabled" } }));
  });

  it("uses /v1 for a bare origin and returns a compatible model list", async () => {
    vi.stubEnv("LLM_API_BASE_URL", "https://provider.example");
    const models = { object: "list", data: [{ id: "portable-editor" }] };
    fetchMock.mockResolvedValue(new Response(JSON.stringify(models), { status: 200 }));
    expect(await listLLMModels()).toEqual(models);
    expect(fetchMock).toHaveBeenCalledWith("https://provider.example/v1/models", expect.objectContaining({ method: "GET", redirect: "error", headers: { authorization: "Bearer fake-provider-secret" } }));
  });

  it.each(["http://provider.example/v1", "https://user:secret@provider.example/v1", "https://provider.example/v1?key=secret", "https://provider.example/v1#fragment", "not-a-url"])("rejects unsafe provider base %s before fetch", async base => {
    vi.stubEnv("LLM_API_BASE_URL", base);
    await expect(listLLMModels()).rejects.toThrow("LLM_API_BASE_URL");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["LLM_API_BASE_URL", "LLM_API_KEY", "INSIGHTS_LLM_MODEL"])("fails closed when %s is absent", async name => {
    vi.stubEnv(name, "");
    await expect(invokeLLM({ messages: [] })).rejects.toThrow(name);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not require a default model when a caller supplies one", async () => {
    vi.stubEnv("INSIGHTS_LLM_MODEL", "");
    await invokeLLM({ model: "explicit", messages: [] });
    expect(sentBody().model).toBe("explicit");
    expect(() => insightsLLMModel()).toThrow("INSIGHTS_LLM_MODEL");
  });

  it("does not retry or expose sensitive error bodies on failed billable calls", async () => {
    fetchMock.mockResolvedValue(new Response("fake-provider-secret private text", { status: 401 }));
    await expect(invokeLLM({ messages: [] })).rejects.toThrow("LLM provider request failed (HTTP 401).");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("rejects invalid completion and catalog payloads", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
    await expect(invokeLLM({ messages: [] })).rejects.toThrow("invalid completion");
    fetchMock.mockResolvedValue(new Response('{"data":[{}]}', { status: 200 }));
    await expect(listLLMModels()).rejects.toThrow("invalid model list");
  });

  it("rejects invalid schema/tool/token options without a provider request", async () => {
    await expect(invokeLLM({ messages: [], response_format: { type: "json_schema", json_schema: { name: "bad", schema: undefined as never } } })).rejects.toThrow("JSON schema");
    await expect(invokeLLM({ messages: [], tool_choice: "required" })).rejects.toThrow("Required tool");
    await expect(invokeLLM({ messages: [], maxTokens: 0 })).rejects.toThrow("max_tokens");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
