
const { DocumentModel } = require("../models/Document");
const { askAI, parseJSON } = require("./aiService");

// Check whether the user is asking for PDF topics
function isTopicQuestion(question) {

    const text = question.toLowerCase();

    const keywords = [
        "topic",
        "topics",
        "chapter",
        "chapters",
        "subject",
        "subjects",
        "contents",
        "outline",
        "syllabus",
        "what is covered",
        "what does this pdf contain",
        "what is in this pdf",
        "विषय",
        "टॉपिक",
        "अध्याय",
        "कौन कौन से",
        "क्या क्या है",
        "क्या क्या टॉपिक",
        "इसमें क्या है"
    ];

    return keywords.some(word => text.includes(word));
}

// Score relevant PDF chunks for normal questions
function scoreChunk(query, text) {

    const stopWords = [
        "what", "which", "where", "when", "why",
        "how", "the", "is", "are", "was", "were",
        "this", "that", "from", "with", "about",
        "tell", "explain", "please", "give", "me",
        "kya", "hai", "ka", "ke", "ki", "ko",
        "mein", "mujhe", "batao", "konsa", "konsi"
    ];

    const terms = query.toLowerCase()
        .split(/\W+/)
        .filter(word => word.length > 2 && !stopWords.includes(word));

    const body = text.toLowerCase();

    return terms.reduce((sum, term) => {
        return sum + (body.includes(term) ? 1 : 0);
    }, 0);
}

// Make small text batches for large PDFs
function createBatches(chunks, maxLength = 9000) {

    const batches = [];
    let currentBatch = [];
    let currentLength = 0;

    for (const chunk of chunks) {

        const text = `[Page ${chunk.page || "Unknown"}]\n${chunk.text}`;

        if (
            currentLength + text.length > maxLength &&
            currentBatch.length
        ) {
            batches.push(currentBatch);

            currentBatch = [];
            currentLength = 0;
        }

        currentBatch.push({
            ...chunk,
            text
        });

        currentLength += text.length;
    }

    if (currentBatch.length) {
        batches.push(currentBatch);
    }

    return batches;
}

// Analyze all PDF content and identify topics
async function analyzePDFTopics(docs) {

    const allChunks = docs.flatMap(doc => {

        return (doc.chunks || []).map(chunk => ({

            text: chunk.text,

            page: chunk.page,

            source: doc.originalName,

            documentId: doc._id.toString()

        }));

    });

    if (!allChunks.length) {

        return {
            answer: "No readable content was found in the uploaded PDF.",
            citations: []
        };

    }

    const batches = createBatches(allChunks);

    const summaries = [];

    // Analyze PDF content batch by batch
    for (let i = 0; i < batches.length; i++) {

        const context = batches[i].map(chunk => chunk.text).join("\n\n");

        const raw = await askAI([

            {
                role: "system",

                content: `
You are an expert PDF study material analyzer.

Analyze ONLY the supplied PDF text.

Identify:
1. Main topics.
2. Subtopics under each main topic.
3. A short explanation of each topic.
4. Important concepts and definitions.

Return valid JSON only in this format:

{
    "topics": [
        {
            "name": "Topic name",
            "subtopics": ["Subtopic 1", "Subtopic 2"],
            "description": "Short explanation based on PDF"
        }
    ]
}

Rules:
- Include only topics actually present in the supplied text.
- Do not invent topics.
- Avoid duplicate topics.
- Do not add outside knowledge.
- If no topic is found, return an empty topics array.
`
            },

            {
                role: "user",

                content: `
PDF CONTENT BATCH ${i + 1}

${context}
`
            }

        ], true);

        const parsed = parseJSON(raw);

        if (parsed && Array.isArray(parsed.topics)) {

            summaries.push(...parsed.topics);

        }

    }

    if (!summaries.length) {

        return {
            answer: "I could not identify any clear topics in the uploaded PDF.",
            citations: []
        };

    }

    // Merge topics from different batches
    const mergedRaw = await askAI([

        {
            role: "system",

            content: `
You are a study material organizer.

Combine the supplied PDF topic analysis.

Return JSON only:

{
    "topics": [
        {
            "name": "Main topic",
            "subtopics": ["Subtopic 1", "Subtopic 2"],
            "description": "Explanation"
        }
    ]
}

Rules:
- Merge duplicate topics.
- Keep all distinct topics.
- Preserve important subtopics.
- Do not introduce new information.
- Use only the supplied analysis.
`
        },

        {
            role: "user",

            content: JSON.stringify(summaries)
        }

    ], true);

    const finalData = parseJSON(mergedRaw);

    if (!finalData || !Array.isArray(finalData.topics)) {

        throw new Error("Unable to organize PDF topics");

    }

    // Prepare readable answer
    let answer = "# Topics Found in Your PDF\n\n";

    answer += `Total Main Topics: ${finalData.topics.length}\n\n`;

    finalData.topics.forEach((topic, index) => {

        answer += `## ${index + 1}. ${topic.name}\n\n`;

        answer += `${topic.description || "No description available."}\n\n`;

        if (
            Array.isArray(topic.subtopics) &&
            topic.subtopics.length
        ) {

            answer += "**Subtopics:**\n";

            topic.subtopics.forEach(subtopic => {

                answer += `- ${subtopic}\n`;

            });

            answer += "\n";

        }

    });

    answer += "\n*This analysis is based on your uploaded PDF content.*";

    // Return PDF citations
    const citations = allChunks.map(chunk => ({

        documentId: chunk.documentId,

        source: chunk.source,

        page: chunk.page

    }));

    const uniqueCitations = [
        ...new Map(
            citations.map(item => [
                `${item.documentId}-${item.page}`,
                item
            ])
        ).values()
    ];

    return {
        answer,
        citations: uniqueCitations
    };

}

// Main RAG function
async function answerFromDocuments(userId, question, documentIds = []) {

    const filter = {

        user: userId,

        status: "ready"

    };

    if (documentIds.length) {

        filter._id = {
            $in: documentIds
        };

    }

    const docs = await DocumentModel.find(filter)
        .select("originalName chunks extractedText");

    if (!docs.length) {

        return {

            answer: "No uploaded PDF was found. Please upload a PDF first.",

            citations: []

        };

    }

    // Special PDF topic analysis
    if (isTopicQuestion(question)) {

        return await analyzePDFTopics(docs);

    }

    // Normal PDF question answering
    const chunks = docs.flatMap(doc => (

        (doc.chunks || []).map(chunk => ({

            ...chunk.toObject(),

            documentId: doc._id.toString(),

            source: doc.originalName

        }))

    ));

    const relevant = chunks

        .map(chunk => ({

            ...chunk,

            score: scoreChunk(question, chunk.text)

        }))

        .filter(chunk => chunk.score > 0)

        .sort((a, b) => b.score - a.score)

        .slice(0, 5);

    if (!relevant.length) {

        return {

            answer: "I could not find this information in your uploaded study material. Please ask a question covered by your PDF.",

            citations: []

        };

    }

    const context = relevant.map((chunk, i) => (

        `[${i + 1}] Source: ${chunk.source}, page: ${chunk.page}\n${chunk.text}`

    )).join("\n\n");

    const answer = await askAI([

        {

            role: "system",

            content: `
You are PrepAI, an exam preparation tutor.

Answer ONLY using the supplied PDF context.

Rules:
- Do not use outside information.
- Explain answers in simple language.
- If information is not available, clearly say it is not present in the uploaded PDF.
- Cite sources using [1], [2] exactly.
`

        },

        {

            role: "user",

            content: `PDF Context:\n${context}\n\nQuestion: ${question}`

        }

    ]);

    return {

        answer,

        citations: relevant.map(chunk => ({

            documentId: chunk.documentId,

            source: chunk.source,

            page: chunk.page

        }))

    };

}

module.exports = {
    answerFromDocuments,
    isTopicQuestion,
    analyzePDFTopics
};
