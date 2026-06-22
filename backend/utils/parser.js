import fs from 'fs';
import pdf from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';
import xlsx from 'xlsx';
import { getGeminiModel } from '../config/ai.js';

/**
 * Extracts text content from a file based on its extension
 * @param {string} filepath - Path to the file
 * @param {string} fileType - Extension / type of the file
 * @returns {Promise<string>} Extracted text content
 */
export const extractTextFromFile = async (filepath, fileType) => {
  const normalizedType = fileType.toLowerCase();
  
  if (!fs.existsSync(filepath)) {
    throw new Error(`File not found at: ${filepath}`);
  }

  try {
    switch (normalizedType) {
      case 'pdf': {
        const fileBuffer = fs.readFileSync(filepath);
        const data = await pdf(fileBuffer);
        return data.text || '';
      }
      
      case 'docx': {
        const result = await mammoth.extractRawText({ path: filepath });
        return result.value || '';
      }
      
      case 'xlsx':
      case 'xls': {
        const workbook = xlsx.readFile(filepath);
        let text = '';
        workbook.SheetNames.forEach(sheetName => {
          const sheet = workbook.Sheets[sheetName];
          text += `Sheet: ${sheetName}\n`;
          text += xlsx.utils.sheet_to_txt(sheet) + '\n';
        });
        return text;
      }
      
      case 'txt': {
        return fs.readFileSync(filepath, 'utf8');
      }
      
      default:
        throw new Error(`Unsupported file type: ${fileType}`);
    }
  } catch (error) {
    console.error(`Error parsing file ${filepath}:`, error);
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
};

/**
 * Uses Gemini AI to analyze text and extract structured metadata
 * @param {string} text - Document text content
 * @returns {Promise<object>} Extracted metadata object
 */
export const extractMetadata = async (text) => {
  if (!text || text.trim().length === 0) {
    return {
      category: 'General',
      summary: 'No content available.',
      extractedEquipment: [],
      extractedMaintenance: [],
      extractedSafety: []
    };
  }

  try {
    // Send a portion of text (first ~12,000 chars) to prevent token limits
    const textSample = text.slice(0, 12000);
    const model = getGeminiModel('gemini-1.5-flash');

    const prompt = `You are an industrial documentation expert. Analyze the following text segment from an industrial document and extract key metadata, including equipment names, maintenance activities, and safety protocols.

Return ONLY a valid JSON object matching the JSON structure below. Do not wrap the JSON in markdown code blocks like \`\`\`json. 

JSON Structure:
{
  "category": "Safety" | "Maintenance" | "Operations" | "Technical" | "General",
  "summary": "A 2-3 sentence summary of the document purpose and scope.",
  "extractedEquipment": ["List unique machines, sensors, equipment, boilers, valves, pumps, turbines mentioned here (max 10)"],
  "extractedMaintenance": ["List maintenance actions, preventive plans, inspection steps, or repairs mentioned here (max 10)"],
  "extractedSafety": ["List safety warnings, LOTO procedures, PPE guidelines, or hazard protocols mentioned here (max 10)"]
}

Text segment:
${textSample}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    
    // Clean up responseText if model wrapped it in markdown code fences
    let cleanedJson = responseText;
    if (cleanedJson.startsWith('```')) {
      cleanedJson = cleanedJson.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
    }

    try {
      const metadata = JSON.parse(cleanedJson);
      
      // Ensure defaults for safety
      return {
        category: metadata.category || 'General',
        summary: metadata.summary || 'Summary unavailable.',
        extractedEquipment: Array.isArray(metadata.extractedEquipment) ? metadata.extractedEquipment : [],
        extractedMaintenance: Array.isArray(metadata.extractedMaintenance) ? metadata.extractedMaintenance : [],
        extractedSafety: Array.isArray(metadata.extractedSafety) ? metadata.extractedSafety : []
      };
    } catch (parseError) {
      console.error('Failed to parse Gemini JSON metadata, falling back to rule-based parser. Raw text:', responseText);
      return fallbackExtraction(text);
    }
  } catch (error) {
    console.error('Gemini metadata extraction failed:', error);
    return fallbackExtraction(text);
  }
};

/**
 * Regex-based backup parser in case AI extraction fails
 */
const fallbackExtraction = (text) => {
  const lowerText = text.toLowerCase();
  
  // Rule-based classification
  let category = 'General';
  if (lowerText.includes('safety') || lowerText.includes('hazard') || lowerText.includes('lockout') || lowerText.includes('loto')) {
    category = 'Safety';
  } else if (lowerText.includes('maintenance') || lowerText.includes('preventive') || lowerText.includes('repair') || lowerText.includes('overhaul')) {
    category = 'Maintenance';
  } else if (lowerText.includes('operator') || lowerText.includes('startup') || lowerText.includes('shutdown')) {
    category = 'Operations';
  } else if (lowerText.includes('specifications') || lowerText.includes('datasheet') || lowerText.includes('technical')) {
    category = 'Technical';
  }

  // Basic regex matches
  const equipmentKeywords = ['boiler', 'pump', 'turbine', 'valve', 'compressor', 'generator', 'motor', 'conveyor', 'heat exchanger', 'sensor', 'actuator', 'transformer'];
  const maintenanceKeywords = ['preventive', 'lubrication', 'calibration', 'overhaul', 'repair', 'inspection', 'replacement', 'cleaning', 'alignment', 'troubleshooting'];
  const safetyKeywords = ['loto', 'lockout', 'tagout', 'ppe', 'hazard', 'safety glasses', 'gloves', 'ear protection', 'extinguisher', 'emergency stop', 'ventilation'];

  const matchKeywords = (keywords) => {
    const matched = [];
    keywords.forEach(kw => {
      const regex = new RegExp(`\\b${kw}s?\\b`, 'gi');
      const matches = text.match(regex);
      if (matches && matched.length < 8) {
        // Capitalize match
        const capitalized = kw.charAt(0).toUpperCase() + kw.slice(1);
        if (!matched.includes(capitalized)) {
          matched.push(capitalized);
        }
      }
    });
    return matched;
  };

  return {
    category,
    summary: text.slice(0, 150) + '...',
    extractedEquipment: matchKeywords(equipmentKeywords),
    extractedMaintenance: matchKeywords(maintenanceKeywords),
    extractedSafety: matchKeywords(safetyKeywords)
  };
};
