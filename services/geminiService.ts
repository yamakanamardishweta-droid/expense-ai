import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ExpenseData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the strict schema for the model output
const expenseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    vendor_name: {
      type: Type.STRING,
      description: "The name of the vendor or merchant."
    },
    date: {
      type: Type.STRING,
      description: "The date of the transaction in DD/MM/YYYY format."
    },
    total_amount: {
      type: Type.NUMBER,
      description: "The final total amount paid (inclusive of tax)."
    },
    currency: {
      type: Type.STRING,
      description: "The 3-letter ISO 4217 currency code (e.g., USD, EUR, GBP, JPY)."
    },
    tax_amount: {
      type: Type.NUMBER,
      description: "The total tax amount (VAT, GST, Sales Tax, etc.) present on the receipt. If tax is 0 or not found, return 0.",
      nullable: true
    },
    line_items: {
      type: Type.ARRAY,
      description: "List of individual items purchased.",
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER, nullable: true },
          unit_price: { type: Type.NUMBER, nullable: true },
          total: { type: Type.NUMBER }
        },
        required: ["description", "total"]
      }
    },
    category: {
      type: Type.STRING,
      description: "Classification of the expense.",
      enum: [
        "Travel",
        "Office Supplies",
        "Software",
        "Utilities",
        "Meals",
        "Inventory",
        "Legal",
        "Marketing",
        "Uncategorized"
      ]
    },
    anomalies: {
      type: Type.ARRAY,
      description: "A list of strings describing any validation anomalies (e.g., future date, missing tax ID, math mismatch, blurred text). Empty if valid.",
      items: { type: Type.STRING }
    },
    spending_insight: {
      type: Type.STRING,
      description: "A single, helpful sentence providing insight into this spending relative to common business expenses."
    }
  },
  required: [
    "vendor_name",
    "date",
    "total_amount",
    "currency",
    "line_items",
    "category",
    "anomalies",
    "spending_insight"
  ]
};

/**
 * Converts a File object to a Base64 string.
 */
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeExpenseFile = async (file: File): Promise<ExpenseData> => {
  try {
    const imagePart = await fileToGenerativePart(file);
    
    // We use gemini-3-flash-preview for fast and accurate multimodal extraction
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          imagePart,
          {
            text: `Extract structured expense data from this document. 
            PAY SPECIAL ATTENTION to the tax amount. Look for labels like "Sales Tax", "VAT", "GST", "TVA", "Tax".
            Convert the currency symbol to its ISO code (e.g. $ -> USD, € -> EUR).
            If there are multiple currencies mentioned, use the one associated with the Final Total.
            Identify line items accurately. If a line item description is too long, summarize it.
            Check for mathematical consistency: do (sum of line items) + tax = total? If not, add an anomaly note.
            Output must be a valid JSON object matching the provided schema.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: expenseSchema,
        temperature: 0.1,
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text from Gemini");

    const parsed = JSON.parse(text);
    // Add default placeholders for missing fields that App expects
    return {
      ...parsed,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    } as ExpenseData;

  } catch (error) {
    console.error("Error analyzing expense:", error);
    throw error;
  }
};