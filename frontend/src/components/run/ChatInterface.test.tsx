import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { streamRun } from "@/lib/sse";
import { ChatInterface } from "./ChatInterface";

vi.mock("@/lib/sse", () => ({ streamRun: vi.fn() }));
beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });

describe("public query experience", () => {
  it("offers sample questions without claiming an unverified connection", () => {
    render(<ChatInterface />);
    expect(screen.queryByText(/Connected to NexusRAG/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /store conversation history/ })).toBeInTheDocument();
  });

  it("keeps failures visible and clears the unfinished assistant bubble", async () => {
    vi.mocked(streamRun).mockRejectedValueOnce(new Error("API authorization required"));
    render(<ChatInterface />);
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox", { name: "Question" }), "What is RAG?");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("API authorization required");
    expect(screen.queryByRole("button", { name: "Stop streaming" })).not.toBeInTheDocument();
    expect(screen.getByText("Idle")).toBeInTheDocument();
  });

  it("shows source evidence from the final response", async () => {
    vi.mocked(streamRun).mockImplementationOnce(async (_request, onEvent) => {
      onEvent({ type: "message.final", data: { text: "Stored in PostgreSQL.", citations: [{ document_uri: "demo://doc/2" }] } });
    });
    render(<ChatInterface />);
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox", { name: "Question" }), "Where is history stored?");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText("Stored in PostgreSQL.")).toBeInTheDocument();
    expect(screen.getByText("Sources (1)")).toBeInTheDocument();
    expect(screen.getByText("demo://doc/2")).toBeInTheDocument();
  });
});
