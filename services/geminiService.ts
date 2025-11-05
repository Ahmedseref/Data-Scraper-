import { GoogleGenAI, Type } from "@google/genai";
import type { TableData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    headers: {
      type: Type.ARRAY,
      description: "The column headers of the table, in order.",
      items: { type: Type.STRING },
    },
    rows: {
      type: Type.ARRAY,
      description: "The data rows of the table. Each item is an array of cell values as strings, corresponding to the headers.",
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
  },
  required: ['headers', 'rows'],
};

export const scrapeTableFromImage = async (base64ImageData: string, mimeType: string): Promise<TableData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: `
              Analyze the provided image containing a data table.
              Extract all data from the table.
              The first row of the table should be treated as the headers.
              Ensure all rows and columns are accurately transcribed.
              Return the data in the specified JSON format.
            `,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedData = JSON.parse(jsonString) as TableData;
    
    if (!parsedData.headers || !parsedData.rows) {
        throw new Error("Invalid data structure received from AI.");
    }

    return parsedData;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && (error.message.includes('RESOURCE_EXHAUSTED') || error.message.includes('429'))) {
        throw new Error("API rate limit exceeded. The app is processing images more slowly to compensate. Please wait.");
    }
    throw new Error("Failed to scrape data. The AI model could not process the image or the format was unexpected.");
  }
};