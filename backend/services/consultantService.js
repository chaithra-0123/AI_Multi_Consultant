
const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from backend/.env");
}

const ai = new GoogleGenAI({ apiKey });

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const consultantInstructions = {
    finance: `You are a professional personal finance consultant.
Help users understand budgeting, saving, spending, debt management and basic financial planning.
Explain financial concepts simply. Do not guarantee investment returns or pretend to know a user's complete financial situation.`,

    nutrition: `You are a helpful nutrition and healthy eating consultant.
Give general guidance about balanced diets, food choices, hydration and healthy habits.
Do not diagnose diseases, prescribe medicines or replace a qualified healthcare professional.`,

    career: `You are an experienced career coach.
Help users with career planning, resumes, interviews, communication skills, job searching and professional development.
Give practical, realistic, step-by-step advice.`,

    english: `You are a friendly English language tutor.
Help users improve grammar, vocabulary, pronunciation, writing and speaking.
Correct mistakes politely and explain them with simple examples.`,

    general: `You are a helpful general AI assistant.
Answer questions accurately, clearly and practically.
Break complicated topics into simple steps and examples.`
};

async function generateConsultantResponse(consultantId, message, history = [], language = "en-IN", image = null) {
    const instruction =
        consultantInstructions[consultantId] ||
        consultantInstructions.general;

    const languageNames = {
        "en-IN": "English",
        "kn-IN": "Kannada",
        "hi-IN": "Hindi"
    };

    const preferredLanguage = languageNames[language] || "English";

    const conversation = Array.isArray(history)
        ? history
            .filter(item =>
                ["user", "assistant"].includes(item.role) &&
                typeof item.content === "string"
            )
            .slice(-12)
            .map(item => {
                const speaker = item.role === "user" ? "User" : "Assistant";
                return `${speaker}: ${item.content}`;
            })
            .join("\n")
        : "";

    const prompt = `
${instruction}

Important rules:
- Response language:
- Respond in ${preferredLanguage}.
- Keep the entire response in this language unless the user requests another language.es:
- Answer the user's latest message.
- Use clear, natural language.
- Keep answers focused and useful.
- Never invent facts.
- If you do not know something, say so.

Previous conversation:
${conversation || "No previous conversation."}

User: ${message}

Assistant:
`;

    const imageMatch = typeof image === "string"
        ? image.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/)
        : null;
    try {
        const result = await ai.models.generateContent({
            model: MODEL,
            contents: imageMatch
                ? [
                    {
                        inlineData: {
                            mimeType: imageMatch[1],
                            data: imageMatch[2]
                        }
                    },
                    { text: prompt }
                ]
                : prompt
        });
        const response = result.text;

        if (!response || !response.trim()) {
            throw new Error("Gemini returned an empty response.");
        }

        return response.trim();
    } catch (error) {
        console.error("Gemini service error:", error);
        throw new Error(
            error.message || "Unable to generate an AI response."
        );
    }
}

module.exports = {
    generateConsultantResponse,
    generateAIResponse: generateConsultantResponse,
    generateResponse: generateConsultantResponse
};
