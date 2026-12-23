# Study AI

## Put it online
1. Unzip, then upload the files inside `study-ai` to a new GitHub repository.
2. In Vercel: Add New > Project > import the repository. Framework preset: Other.
3. Add the variables from `.env.example` under Environment Variables.
   - Anthropic key: console.anthropic.com
   - OpenAI key (diagrams only): platform.openai.com
4. Deploy. Give students STUDENT_CODE and teachers TEACHER_CODE.

Never put real keys in GitHub.

## Limits of this version
- Login uses a shared class code, not individual accounts.
- Chats are not saved after a page refresh.
- "Video lesson" is slides read aloud by the browser, not a downloadable video file.
- No rate limit: set a spending limit on both API accounts.
- The study-only rule is an AI instruction, so test it; it can make mistakes.
- Check the privacy rules of your school before children use it.
