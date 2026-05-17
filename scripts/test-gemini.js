const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

async function test() {
    const envPath = path.join(process.cwd(), '.env.local');
    let apiKey = process.env.GEMINI_API_KEY;

    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const match = envContent.match(/GEMINI_API_KEY=["']?(.*?)["']?$/m);
      if (match) {
        apiKey = match[1].trim();
      }
    }

    if (!apiKey) {
        console.error("No API Key found.");
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Updated priority list matching route.js
    const modelsToTry = [
      "gemini-2.5-flash-lite", 
      "gemini-2.0-flash",      
      "gemini-2.0-flash-lite", 
      "gemini-2.5-flash", 
      "gemini-flash-latest"   
    ];
    
    console.log("Starting connectivity test sequence...");

    for (const modelName of modelsToTry) {
        console.log(`\nAttempting model: ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Test connection. Reply with 'OK'.");
            const response = result.response.text();
            console.log(`SUCCESS: ${modelName} is working! Response: ${response.trim()}`);
            console.log("You can likely use the app now.");
            return; 
        } catch (error) {
            console.error(`FAILED: ${modelName} - ${error.message}`);
            if (error.message.includes("429")) {
                console.log("-> Quota exceeded. Proceeding to next fallback model...");
            }
        }
    }
    console.log("\nAll models failed.");
}

test();
