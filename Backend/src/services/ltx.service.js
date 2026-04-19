const generateVideoBuffer = async (imageUri, script) => {
    console.log(`Calling LTX Video Generation API for script: ${script}`);
    
    const url = "https://api.ltx.video/v1/image-to-video";
    const payload = {
        image_uri: imageUri,
        prompt: script,
        model: "ltx-2-3-pro",
        duration: 8,
        resolution: "1920x1080"
    };

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${process.env.LTX_API_KEY}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`LTX API error: ${response.status} ${errText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
};

module.exports = {
   generateVideoBuffer
};
