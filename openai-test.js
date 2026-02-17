const OpenAI = require('openai');

const openai = new OpenAI({
    // WARNING: Never hardcode API keys in source code.
    // In production, use environment variables or a secure backend proxy.
    apiKey: 'REPLACED_WITH_SECURE_KEY'
});

async function test() {
    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: 'Salom' }],
            max_tokens: 10
        });
        console.log('Success:', completion.choices[0].message.content);
    } catch (error) {
        console.error('Error:', error);
    }
}

test();