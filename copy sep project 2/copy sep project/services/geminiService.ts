
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Subject, FixedClass, FacultyUnavailability } from "../types";

const generateTimetablePrompt = ({
  departments,
  sections,
  days,
  classrooms,
  maxClassesDay,
  departmentSubjects,
  rooms,
}: {
  departments: string[];
  sections: string[];
  days: string[];
  classrooms: number;
  maxClassesDay: number;
  departmentSubjects: { [key: string]: Subject[] };
  rooms: string[];
}) => `Generate a college timetable in JSON format.

DEPARTMENTS: ${departments.join(", ")}
SECTIONS: ${sections.join(", ")}
DAYS: Monday, Tuesday, Wednesday, Thursday, Friday
TIME SLOTS: 09:00-10:00, 10:00-11:00, 12:00-13:00, 13:00-14:00, 14:00-15:00, 15:00-16:00
ROOMS: ${rooms.slice(0, 10).join(", ")}

SUBJECTS:
${Object.entries(departmentSubjects).map(([dept, subjects]) => 
  `${dept}: ${(subjects as Subject[]).map(s => `${s.name}(${s.faculty})`).join(', ')}`
).join('\n')}

OUTPUT ONLY THIS JSON STRUCTURE - GENERATE ONE TIMETABLE FOR EACH DEPARTMENT:
[
  {
    "department": "Computer Science & Engineering (CSE)",
    "section": "A", 
    "schedule": {
      "Monday": [
        {"time": "09:00 - 10:00", "subject": "JAVA", "faculty": "Anuradha", "room": "R101"},
        {"time": "10:00 - 11:00", "subject": "MLP", "faculty": "Satya Sir", "room": "R102"},
        {"time": "12:00 - 13:00", "subject": "P&S", "faculty": "Navya", "room": "R103"},
        {"time": "13:00 - 14:00", "subject": "CCHS", "faculty": "Acharyulu Sir", "room": "R104"},
        {"time": "14:00 - 15:00", "subject": "Library", "room": "Library"},
        {"time": "15:00 - 16:00", "subject": "Sports", "room": "Playground"}
      ],
      "Tuesday": [6 slots...],
      "Wednesday": [6 slots...],
      "Thursday": [6 slots...],
      "Friday": [6 slots...]
    }
  },
  {
    "department": "Mechanical Engineering (ME)",
    "section": "A",
    "schedule": {
      "Monday": [6 slots with ME subjects...],
      "Tuesday": [6 slots...],
      "Wednesday": [6 slots...],
      "Thursday": [6 slots...],
      "Friday": [6 slots...]
    }
  }
  // ... continue for ALL ${departments.length} departments listed above
]

RULES:
- Each day needs exactly 6 time slots
- Fill empty slots with "Library", "Sports", or "Self-study"
- No faculty field for Library/Sports/Self-study
- Return only JSON, no explanations`;

// Fast fallback timetable generator
const generateFallbackTimetable = (formData: any) => {
  const { departments, departmentSubjects, rooms } = formData;
  const timeSlots = ["09:00 - 10:00", "10:00 - 11:00", "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00", "15:00 - 16:00"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const fillers = ["Library", "Sports", "Self-study"];
  const fillerRooms = ["Library", "Playground", "Study Hall"];
  
  return departments.map((dept: string) => {
    const subjects = departmentSubjects[dept] || [];
    const schedule: any = {};
    
    // Shuffle subjects for variety
    const shuffledSubjects = [...subjects].sort(() => Math.random() - 0.5);
    
    days.forEach((day, dayIndex) => {
      schedule[day] = timeSlots.map((time, slotIndex) => {
        // Better distribution of subjects
        if (shuffledSubjects.length > 0) {
          const subjectIndex = (dayIndex * 3 + slotIndex) % shuffledSubjects.length;
          const subject = shuffledSubjects[subjectIndex];
          
          // Add some variety - not every slot needs to be a subject
          if (slotIndex === 4 || (slotIndex === 5 && Math.random() > 0.5)) {
            const fillerIndex = slotIndex % fillers.length;
            return {
              time,
              subject: fillers[fillerIndex],
              room: fillerRooms[fillerIndex]
            };
          }
          
          return {
            time,
            subject: subject.name,
            faculty: subject.faculty,
            room: rooms[slotIndex % rooms.length]
          };
        } else {
          const fillerIndex = slotIndex % fillers.length;
          return {
            time,
            subject: fillers[fillerIndex],
            room: fillerRooms[fillerIndex]
          };
        }
      });
    });
    
    return {
      department: dept,
      section: "A",
      schedule
    };
  });
};

export const generateTimetablesWithGemini = async (
  formData: any
): Promise<any> => {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    console.log('API Key available:', !!apiKey);
    console.log('Form data received:', formData);

    if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
      throw new Error('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in your .env.local file with a valid Google AI API key.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const prompt = generateTimetablePrompt(formData);
    console.log('Generated prompt length:', prompt.length);

    // For multiple departments, use fallback immediately to avoid long wait times
    if (formData.departments.length > 2) {
      console.log(`Generating ${formData.departments.length} departments - using fast fallback generator`);
      const fallbackResult = generateFallbackTimetable(formData);
      console.log(`Fast fallback generated ${fallbackResult.length} timetables for departments:`, fallbackResult.map((tt: any) => tt.department));
      return fallbackResult;
    }

    // List of models to try in order of preference (fastest first)
    const modelsToTry = [
      "models/gemini-2.0-flash",
      "models/gemini-flash-latest"
    ];

    let lastError: any;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Trying model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });

        // Reduced timeout for faster response
        let retries = 1; // Only 1 retry for speed
        while (retries > 0) {
          try {
            // Shorter timeout to prevent long waits
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Request timeout')), 15000) // 15 second timeout
            );
            
            const generatePromise = model.generateContent(prompt);
            const result = await Promise.race([generatePromise, timeoutPromise]) as any;
            const response = result.response;

            const jsonText = response.text().trim();
            console.log('Generated timetable response:', jsonText);

            // Try to extract JSON from the response if it's wrapped in markdown
            let cleanJson = jsonText;
            if (jsonText.includes('```json')) {
              const match = jsonText.match(/```json\s*([\s\S]*?)\s*```/);
              if (match) {
                cleanJson = match[1];
              }
            } else if (jsonText.includes('```')) {
              const match = jsonText.match(/```\s*([\s\S]*?)\s*```/);
              if (match) {
                cleanJson = match[1];
              }
            }

            console.log('Cleaned JSON:', cleanJson);

            const parsedData = JSON.parse(cleanJson);
            console.log('Parsed data structure:', JSON.stringify(parsedData, null, 2));
            console.log(`Generated ${parsedData.length} timetables for departments:`, parsedData.map((tt: any) => tt.department));

            // Validate the structure
            if (!Array.isArray(parsedData)) {
              throw new Error('Response is not an array');
            }

            for (const timetable of parsedData) {
              if (!timetable.department || !timetable.section || !timetable.schedule) {
                throw new Error('Invalid timetable structure: missing department, section, or schedule');
              }

              const schedule = timetable.schedule;
              const requiredDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

              for (const day of requiredDays) {
                if (!schedule[day] || !Array.isArray(schedule[day])) {
                  throw new Error(`Invalid schedule structure: missing or invalid ${day}`);
                }

                if (schedule[day].length !== 6) {
                  console.warn(`Warning: ${day} has ${schedule[day].length} slots instead of 6`);
                }
              }
            }

            return parsedData;
          } catch (retryError: any) {
            if ((retryError.message?.includes('overloaded') || retryError.message?.includes('timeout')) && retries > 1) {
              console.log(`Model ${modelName} failed (${retryError.message}), trying fallback immediately...`);
              retries = 0; // Skip retries, go to fallback
              break;
            }
            throw retryError;
          }
        }
      } catch (error: any) {
        console.log(`Model ${modelName} failed:`, error.message);
        lastError = error;

        // If it's an overload error, try the next model immediately
        if (error.message?.includes('overloaded')) {
          continue;
        }

        // For other errors, also try the next model
        continue;
      }
    }

    // If all models failed, generate a simple fallback timetable
    console.log('All AI models failed, generating fallback timetable...');
    const fallbackResult = generateFallbackTimetable(formData);
    console.log(`Fallback generated ${fallbackResult.length} timetables for departments:`, fallbackResult.map((tt: any) => tt.department));
    return fallbackResult;
  } catch (error) {
    console.error("Error generating timetable:", error);
    let errorMessage = "Failed to generate timetable. The AI model returned an unexpected response.";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    throw new Error(errorMessage);
  }
};
