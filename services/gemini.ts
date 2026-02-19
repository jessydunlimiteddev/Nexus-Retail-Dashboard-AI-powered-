import { GoogleGenAI, Chat, GenerateContentResponse, Type, FunctionDeclaration } from "@google/genai";

// Initialize Gemini Client Lazily
let aiInstance: GoogleGenAI | null = null;

const getAI = (): GoogleGenAI => {
  if (!aiInstance) {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Gemini API Key is not defined in environment variables.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

/**
 * Function declarations for the assistant to interact with the store.
 */
const getInventoryTool: FunctionDeclaration = {
  name: "get_inventory",
  parameters: {
    type: Type.OBJECT,
    description: "Get the current list of products in the inventory, including stock levels and prices.",
    properties: {},
  },
};

const getOrdersTool: FunctionDeclaration = {
  name: "get_orders",
  parameters: {
    type: Type.OBJECT,
    description: "Get the list of recent customer orders and their statuses.",
    properties: {},
  },
};

const updateProductStockTool: FunctionDeclaration = {
  name: "update_product_stock",
  parameters: {
    type: Type.OBJECT,
    description: "Update the stock quantity for a specific product.",
    properties: {
      productId: { type: Type.STRING, description: "The unique ID of the product." },
      newStock: { type: Type.NUMBER, description: "The new stock quantity." },
    },
    required: ["productId", "newStock"],
  },
};

const updateOrderStatusTool: FunctionDeclaration = {
  name: "update_order_status",
  parameters: {
    type: Type.OBJECT,
    description: "Update the status of a specific order.",
    properties: {
      orderId: { type: Type.STRING, description: "The unique ID of the order (e.g. #ORD-1234)." },
      newStatus: { 
        type: Type.STRING, 
        description: "The new status of the order.",
        enum: ["Pending", "Shipped", "Delivered", "Cancelled"]
      },
    },
    required: ["orderId", "newStatus"],
  },
};

export const storeTools = [
  { functionDeclarations: [getInventoryTool, getOrdersTool, updateProductStockTool, updateOrderStatusTool] }
];

/**
 * Generates a quick description for a product.
 * Uses Flash model for speed.
 */
export const generateProductDescription = async (productName: string, category: string): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `You are an expert e-commerce copywriter. Write a compelling, short marketing description (max 2 sentences) for a product named "${productName}" in the category "${category}". Highlight key features and benefits to drive sales.`;
    
    const response: GenerateContentResponse = await getAI().models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "No description generated.";
  } catch (error) {
    console.error("Gemini Flash Error:", error);
    return "Failed to generate description. Please try again.";
  }
};

/**
 * Performs deep strategic analysis using Thinking Mode.
 * Uses Pro model with high thinking budget.
 */
export const performDeepAnalysis = async (query: string): Promise<string> => {
  try {
    const model = 'gemini-3-pro-preview';
    const response: GenerateContentResponse = await getAI().models.generateContent({
      model,
      contents: query,
      config: {
        thinkingConfig: {
          thinkingBudget: 32768, // Max budget for deep reasoning
        },
      },
    });

    return response.text || "Analysis complete, but no output returned.";
  } catch (error) {
    console.error("Gemini Pro Thinking Error:", error);
    return "Failed to perform analysis. The model might be busy or the query too complex.";
  }
};

/**
 * Creates a chat session for the assistant.
 */
export const createChatSession = (): Chat => {
  return getAI().chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      tools: storeTools,
      systemInstruction: `You are a helpful, professional e-commerce assistant named 'Nexus AI'. 
      You help store owners manage their business by providing data and performing updates.
      
      You have access to tools that can:
      1. Fetch inventory data.
      2. Fetch order data.
      3. Update product stock.
      4. Update order status.
      
      When asked about the store, use the tools to get the most up-to-date information.
      If you update something, confirm the action to the user.
      Keep answers concise unless asked for details.`,
    },
  });
};