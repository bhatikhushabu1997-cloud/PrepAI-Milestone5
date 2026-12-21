
const { DocumentModel } = require("../models/Document");
const { askAI } = require("./aiService");

function scoreChunk(query, text) {

    const terms = query.toLowerCase().split(/\W+/).filter(Boolean);

    const body = text.toLowerCase();

    return terms.reduce((sum, term) => {

        return sum + (body.includes(term) ? 1 : 0);

    }, 0);

}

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
        .select("originalName chunks");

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

            answer: "I could not find this information in your uploaded study material. Please upload relevant notes or ask a question covered by your PDFs.",

            citations: []

        };

    }

    const context = relevant.map((chunk, i) => (

        `[${i + 1}] Source: ${chunk.source}, page: ${chunk.page}\n${chunk.text}`

    )).join("\n\n");

    const answer = await askAI([

        {
            role: "system",

            content: "You are PrepAI, an exam preparation tutor. Answer ONLY from the supplied context. If the answer is not supported, say it is not present in the uploaded material. Cite sources using [1], [2] exactly."
        },

        {
            role: "user",

            content: `Context:\n${context}\n\nQuestion: ${question}`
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
    answerFromDocuments
};
