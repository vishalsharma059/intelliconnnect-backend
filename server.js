import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { createServer } from "http";
import { Server } from "socket.io";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import postRoutes from "./src/routes/post.routes.js";
import chatRoutes from "./src/routes/chat.routes.js";
import { initSocket } from "./src/config/socket.js";
import errorMiddleware from "./src/middlewares/error.middleware.js";

dotenv.config();

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "http://localhost:3001",
];

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

initSocket(io);

app.get("/", (req, res) => {
  res.send("Backend running");
});

const port = process.env.PORT;

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/post", postRoutes);
app.use("/api/chat", chatRoutes);

app.use(errorMiddleware);

httpServer.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`✅ Socket.io listening on ${port}`);
});
