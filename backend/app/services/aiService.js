
const { Groq } = require("groq-sdk");

const client = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

async function askAI(messages, json = false) {

    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is missing in backend .env");
    }

    const result = await client.chat.completions.create({

        model: MODEL,

        messages,

        temperature: 0.2,

        ...(json ? {
            response_format: {
                type: "json_object"
            }
        } : {})

    });

    return result.choices?.[0]?.message?.content || "";

}

function parseJSON(text) {

    const clean = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();

    return JSON.parse(clean);

}

module.exports = {
    askAI,
    parseJSON
};
