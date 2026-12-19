export const config = {
  PORT: process.env.PORT || (3000 as number),

  //llm
  GROQ_API_KEY: process.env.GROQ_API_KEY,
  GROQ_MODEL: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

  //report email
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
  FRONTEND_URL: process.env.FRONTEND_URL,
};
