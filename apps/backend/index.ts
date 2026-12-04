import express from "express"
import cors from "cors"
import { chatRouter } from "./api/routes/chat/chat.route"
import { authRouter } from "./api/routes/auth/auth.route"

const app = express()
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
)
app.use(express.json())

app.get("/health", (_, res) => {
  res.status(200).json({
    success: true,
    message: "Scoutly SERVER is running",
  })
})

app.use("/api/v1/google", authRouter)
app.use("/api/v1/ask/scoutly", chatRouter)

async function main() {
  try {
    // TODO await prisma connect

    console.log("DB connected successfully.")

    app.listen(process.env.PORT, () => {
      console.log(`Server started on PORT: ${process.env.PORT}`)
    })
  } catch (error) {
    console.error("Error connecting to DB: ", error)
    process.exit()
  }
}

main()
