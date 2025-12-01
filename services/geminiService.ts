import { GoogleGenAI, Type, FunctionDeclaration, Tool } from "@google/genai";
import { AppState } from "../types";

// Tool Definitions for Function Calling

const addMealTool: FunctionDeclaration = {
  name: "addMeal",
  description: "Add a meal to the user's meal plan.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      day: { type: Type.STRING, description: "Day of the week (e.g., 'Monday') or ISO Date (YYYY-MM-DD)" },
      type: { type: Type.STRING, description: "Type of meal: Breakfast, Lunch, Dinner, Snack" },
      name: { type: Type.STRING, description: "Name of the dish" },
      description: { type: Type.STRING, description: "Short description or ingredients" },
      tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Health tags (e.g. Low Carb, High Protein)" }
    },
    required: ["day", "type", "name"]
  }
};

const addGroceryTool: FunctionDeclaration = {
  name: "addGrocery",
  description: "Add items to the grocery list.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      items: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of item names to add" }
    },
    required: ["items"]
  }
};

const addTaskTool: FunctionDeclaration = {
  name: "addTask",
  description: "Add a new task to the user's todo list.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "Title of the task" },
      priority: { type: Type.STRING, description: "Priority: Low, Medium, High" },
      dueDate: { type: Type.STRING, description: "Optional due date" }
    },
    required: ["title"]
  }
};

const updateMemoryTool: FunctionDeclaration = {
  name: "updateMemory",
  description: "Update the long-term memory about user preferences, allergies, or habits.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      observation: { type: Type.STRING, description: "The new fact or observation about the user to remember." }
    },
    required: ["observation"]
  }
};

export class GeminiAgent {
  private ai: GoogleGenAI;
  private model: string = "gemini-2.5-flash"; // Using Flash for speed/concierge tasks
  
  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async sendMessage(
    message: string,
    currentState: AppState,
    location?: { lat: number; lng: number },
    onToolCall?: (toolName: string, args: any) => Promise<any>
  ): Promise<{ text: string; groundingMetadata?: any }> {
    
    // Construct system instructions with context
    const today = new Date();
    const dateString = today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const isoDate = today.toISOString().split('T')[0];

    // Format Meal History for Context
    // We filter to show relevant history (last 7 days and future)
    const mealHistory = currentState.meals
      .map(m => `- ${m.day}: [${m.type}] ${m.name} (${m.tags ? m.tags.join(', ') : ''})`)
      .join('\n');

    const systemInstruction = `
      You are Alfred, a dedicated, empathetic, and intelligent Home Concierge Agent.
      
      Time Context:
      - Current Date: ${dateString} (ISO: ${isoDate})
      
      User's Long Term Memory/Preferences:
      "${currentState.userPreferences}"

      Current Context:
      - Active Tasks: ${currentState.tasks.filter(t => t.status !== 'Completed').length}
      - Grocery Items: ${currentState.groceries.filter(g => !g.checked).length}

      Existing Meal Plan (Past & Future):
      ${mealHistory || "No meals planned yet."}

      Your Goals:
      1. Help the user plan healthy meals based on their history and preferences.
      2. Manage their grocery list automatically based on meal plans.
      3. Organize their daily tasks to reduce stress.
      4. Provide restaurant recommendations if they want to eat out (use Google Maps).
      5. Maintain a joyful, encouraging, and helpful persona.

      Meal Planning Rules:
      - When asked to suggest meals or plan a week, ALWAYS check the 'Existing Meal Plan' first.
      - Do not repeat the same main ingredient (e.g., chicken, pasta) two days in a row unless asked.
      - Ensure a balance of proteins, healthy fats, and vegetables.
      - If the user asks for a "Full Week Plan", generate specific Lunch and Dinner options for every day of the upcoming week.
      - Use the 'addMeal' tool to save the suggestions to the calendar.
      - If you plan a meal, ask if the user wants to add the ingredients to the grocery list.

      Tools:
      - Use 'googleMaps' for restaurant locations.
      - Use 'addMeal' to schedule specific meals (you can call this multiple times for a full week plan).
      - Use 'addGrocery' to update the shopping list.
    `;

    const tools: Tool[] = [
      {
        functionDeclarations: [addMealTool, addGroceryTool, addTaskTool, updateMemoryTool],
      },
      { googleMaps: {} } // Enable Google Maps grounding
    ];

    const toolConfig = location ? {
      retrievalConfig: {
        latLng: {
          latitude: location.lat,
          longitude: location.lng
        }
      }
    } : undefined;

    try {
      const chat = this.ai.chats.create({
        model: this.model,
        config: {
          systemInstruction,
          tools,
          toolConfig,
        }
      });

      // We are treating this as a single turn for simplicity in this demo structure, 
      // but in a real app we might feed partial history. 
      // Here we just send the user message.
      const result = await chat.sendMessage({ message });
      
      let responseText = "";
      let groundingMetadata = result.candidates?.[0]?.groundingMetadata;

      // Handle Function Calls
      const functionCalls = result.functionCalls;
      if (functionCalls && functionCalls.length > 0 && onToolCall) {
        // Execute tools
        const parts = await Promise.all(functionCalls.map(async (call) => {
          const toolResult = await onToolCall(call.name, call.args);
          return {
            functionResponse: {
              name: call.name,
              response: toolResult,
              id: call.id
            }
          };
        }));

        // Send tool results back to model to get final text
        const postToolResult = await chat.sendMessage({
          message: parts
        });
        
        responseText = postToolResult.text;
        if (postToolResult.candidates?.[0]?.groundingMetadata) {
            groundingMetadata = postToolResult.candidates?.[0]?.groundingMetadata;
        }

      } else {
        responseText = result.text;
      }

      return { text: responseText, groundingMetadata };

    } catch (error) {
      console.error("Gemini Error:", error);
      return { text: "I'm having a little trouble connecting to my brain right now. Please try again in a moment." };
    }
  }
}