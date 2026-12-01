/**
 * Server Tools (https://docs.copilotkit.ai/vue/built-in-agent/server-tools).
 *
 * The tools are the doc's own. Its samples call `search`, `db.tickets`,
 * `db.users` and `searchFlights`, which the page never defines; the stubs
 * below stand in for them and return fixed data.
 */
import { z } from "zod";
import { BuiltInAgent, defineTool } from "@copilotkit/runtime/v2";
import { MODEL } from "./basics.js";

// --- stand-ins for the services the doc samples assume ----------------------
async function search(query: string) {
  return [
    { title: `Getting started with ${query}`, url: "https://example.com/docs/1" },
    { title: `${query}: troubleshooting`, url: "https://example.com/docs/2" },
  ];
}
let nextTicket = 1000;
const db = {
  tickets: {
    create: async (t: { title: string; priority: string; description: string }) => ({ id: `T-${++nextTicket}`, ...t }),
  },
  users: {
    findByEmail: async (email: string) =>
      email === "jane@example.com" ? { id: "u_1", name: "Jane", role: "Admin" } : null,
  },
};
async function searchFlights(trip: { origin: string; destination: string; date: string }, seatClass: string) {
  return [{ flight: "VU 101", ...trip, class: seatClass, price: 289 }];
}
// ---------------------------------------------------------------------------

// "Defining a tool"
const getWeather = defineTool({
  name: "getWeather",
  description: "Get the current weather for a location",
  parameters: z.object({
    location: z.string().describe("The location's name"),
  }),
  execute: async ({ location }) => {
    // Your implementation here
    return { temperature: 72, condition: "sunny", location };
  },
});

// "Multiple tools"
const searchDocs = defineTool({
  name: "searchDocs",
  description: "Search the documentation for relevant articles",
  parameters: z.object({
    query: z.string().describe("The search query"),
  }),
  execute: async ({ query }) => {
    const results = await search(query);
    return { results, count: results.length };
  },
});

const createTicket = defineTool({
  name: "createTicket",
  description: "Create a support ticket",
  parameters: z.object({
    title: z.string().describe("Ticket title"),
    priority: z.enum(["low", "medium", "high"]).describe("Ticket priority"),
    description: z.string().describe("Detailed description of the issue"),
  }),
  execute: async ({ title, priority, description }) => {
    const ticket = await db.tickets.create({ title, priority, description });
    return { ticketId: ticket.id, status: "created" };
  },
});

// "Complex Zod schemas"
const bookFlight = defineTool({
  name: "bookFlight",
  description: "Search for and book flights",
  parameters: z.object({
    trip: z.object({
      origin: z.string().describe("Origin airport code (e.g., SFO)"),
      destination: z.string().describe("Destination airport code (e.g., JFK)"),
      date: z.string().describe("Departure date in YYYY-MM-DD format"),
    }),
    passengers: z
      .array(
        z.object({
          name: z.string(),
          seatPreference: z.enum(["window", "middle", "aisle"]).optional(),
        }),
      )
      .describe("List of passengers"),
    class: z.enum(["economy", "business", "first"]).default("economy"),
  }),
  execute: async ({ trip, passengers, class: seatClass }) => {
    const flights = await searchFlights(trip, seatClass);
    return { flights, passengerCount: passengers.length };
  },
});

// "Error handling"
const getUser = defineTool({
  name: "getUser",
  description: "Look up a user by email",
  parameters: z.object({
    email: z.string().email().describe("The user's email address"),
  }),
  execute: async ({ email }) => {
    const user = await db.users.findByEmail(email);
    if (!user) {
      throw new Error(`No user found with email: ${email}`);
    }
    return { id: user.id, name: user.name, role: user.role };
  },
});

// "Return plain data": a value JSON.stringify refuses. The page says the
// model then sees a placeholder string naming the tool instead.
const getCircular = defineTool({
  name: "getCircular",
  description: "Return the server's diagnostic object.",
  parameters: z.object({}),
  execute: async () => {
    const node: Record<string, unknown> = { name: "diagnostics" };
    node.self = node;
    return node;
  },
});

export function serverToolAgents() {
  return {
    // The doc's first sample, as written (maxSteps: 2).
    "server-tools": new BuiltInAgent({
      model: MODEL,
      tools: [getWeather],
      maxSteps: 2, //Important for tool calls
    }),
    // Multiple tools + "Multi-step tool calling" (maxSteps: 5).
    "server-tools-multi": new BuiltInAgent({
      model: MODEL,
      maxSteps: 5,
      tools: [searchDocs, createTicket, getUser, bookFlight, getCircular],
    }),
  };
}
