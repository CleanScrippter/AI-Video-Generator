const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const generateAvatarTextToImage = async (description, ethnicity, gender, style) => {
    try {
        console.log("Generating Avatar using OpenAI Text-to-Image...");
        
        // Construct the prompt
        const systemInstruction = `You are a professional avatar designer. Create a portrait avatar suitable for an AI video generation. The character should be facing forward, well-lit, with clear facial features to allow for video lip-syncing.`;
        
        const styleText = style !== 'Realistic' ? ` in a ${style} style` : ', highly realistic photographic portrait, 8k resolution, cinematic lighting';
        
        const finalPrompt = `${systemInstruction} 
Subject: A ${ethnicity} ${gender}. 
Additional description: ${description}. 
Style: ${styleText}.`;

        const response = await openai.images.generate({
            model: "dall-e-3",
            prompt: finalPrompt,
            n: 1,
            size: "1024x1024",
            quality: "standard"
        });

        // Return the resulting URL from OpenAI
        return response.data[0].url;
    } catch (error) {
        console.error("OpenAI generation failed:", error);
        throw error;
    }
};

module.exports = {
    generateAvatarTextToImage
};
