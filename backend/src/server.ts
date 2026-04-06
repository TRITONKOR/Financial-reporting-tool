import cors from "cors";
import express from "express";
import morgan from "morgan";
import reportsRouter from "./routes/reports/reports.ts";

const app = express();
const PORT = process.env["PORT"] ?? 3000;

app.use(morgan("dev"));

app.use(
    cors({
        origin: process.env["FRONTEND_URL"] ?? "http://localhost:5173",
    }),
);
app.use(express.json());

app.use("/api", reportsRouter);

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.listen(PORT, () => {
    console.log(`✅ Backend запущено на http://localhost:${PORT}`);
});
