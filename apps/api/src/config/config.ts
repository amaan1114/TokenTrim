export const config = {
  PORT: process.env.PORT || (3000 as number),

  //llm
  GROQ_API_KEY: process.env.GROQ_API_KEY,
  GROQ_MODEL: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
};
