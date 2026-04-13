import type { Request, Response } from "express";
import { Router } from "express";
import { createBalanceReport } from "../../app/useCases/createBalanceReport.ts";
import { createFinanceReport } from "../../app/useCases/createFinanceReport.ts";
import { getBalanceReports } from "../../app/useCases/getBalanceReports.ts";
import { getBalanceReportValues } from "../../app/useCases/getBalanceReportValues.ts";
import { getCompanyReports } from "../../app/useCases/getCompanyReports.ts";
import { getCompanyReportValues } from "../../app/useCases/getCompanyReportValues.ts";
import { getFinanceReports } from "../../app/useCases/getFinanceReports.ts";
import { getFinanceReportValues } from "../../app/useCases/getFinanceReportValues.ts";
import { SQLiteBalanceReportRepository } from "../../infra/repositories/SQLiteBalanceReportRepository.ts";
import { SQLiteCompanyReportRepository } from "../../infra/repositories/SQLiteCompanyReportRepository.ts";
import { SQLiteFinanceReportRepository } from "../../infra/repositories/SQLiteFinanceReportRepository.ts";
import type {
    AddReportValuesRequest,
    AddReportValuesResponse,
    CreateReportRequest,
    CreateReportResponse,
    ErrorResponse,
    GetReportValuesResponse,
} from "./types/report.ts";

const router = Router();
const balanceRepository = new SQLiteBalanceReportRepository();
const financeRepository = new SQLiteFinanceReportRepository();
const companyRepository = new SQLiteCompanyReportRepository();

// GET /api/reports
router.get(
    "/reports/:type",
    async (
        _req: Request<{ type: "balance" | "finance" }>,
        res: Response<CreateReportResponse[] | ErrorResponse>,
    ) => {
        try {
            const type = _req.params.type;

            let reports = null;

            if (type === "balance") {
                reports = await getBalanceReports(balanceRepository);
            } else if (type === "finance") {
                reports = await getFinanceReports(financeRepository);
            } else if (type === "company") {
                reports = await getCompanyReports(companyRepository);
            } else {
                return res.status(400).json({ error: "Невідомий тип звіту" });
            }

            res.json(reports.map((r) => ({ ...r, type })));
        } catch {
            res.status(500).json({ error: "Помилка отримання звітів" });
        }
    },
);

router.get(
    "/reports/:type/:id/values",
    async (
        _req: Request<{ id: string; type: "balance" | "finance" | "company" }>,
        res: Response<
            | GetReportValuesResponse<
                  | { code: number; startValue: number; endValue: number }
                  | { code: number; value: number }
              >
            | ErrorResponse
        >,
    ) => {
        try {
            const type = _req.params.type;
            const reportId = Number(_req.params.id);
            let values = null;
            if (type === "balance") {
                values = await getBalanceReportValues(
                    balanceRepository,
                    reportId,
                );
            } else if (type === "finance") {
                values = await getFinanceReportValues(
                    financeRepository,
                    reportId,
                );
            } else if (type === "company") {
                values = await getCompanyReportValues(
                    companyRepository,
                    reportId,
                );
            } else {
                return res.status(400).json({ error: "Невідомий тип звіту" });
            }

            res.json({ values });
        } catch {
            res.status(500).json({ error: "Помилка отримання звітів" });
        }
    },
);

// POST /api/reports
router.post(
    "/reports",
    async (
        req: Request<{}, {}, CreateReportRequest>,
        res: Response<CreateReportResponse | ErrorResponse>,
    ) => {
        try {
            const { reportDate, companyName, type } = req.body;

            let newReport;

            if (type === "balance") {
                newReport = await createBalanceReport(balanceRepository, {
                    reportDate,
                    companyName,
                });
            } else if (type === "finance") {
                newReport = await createFinanceReport(financeRepository, {
                    reportDate,
                    companyName,
                });
            } else if (type === "company") {
                newReport = await companyRepository.create({
                    reportDate,
                    companyName,
                });
            } else {
                return res.status(400).json({ error: "Невідомий тип звіту" });
            }

            res.status(201).json({ ...newReport, type });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Помилка створення звіту" });
        }
    },
);

router.post(
    "/reports/:type/:id/values",
    async (
        req: Request<
            { id: string; type: "balance" | "finance" | "company" },
            {},
            AddReportValuesRequest<
                | { code: number; startValue: number; endValue: number }
                | { code: number; value: number }
            >
        >,
        res: Response<AddReportValuesResponse | ErrorResponse>,
    ) => {
        try {
            const reportId = Number(req.params.id);
            const type = req.params.type;
            const { values } = req.body;

            if (type === "balance") {
                await balanceRepository.addValues(reportId, values as any);
            } else if (type === "finance") {
                await financeRepository.addValues(reportId, values as any);
            } else if (type === "company") {
                await companyRepository.addValues(reportId, values as any);
            } else {
                return res.status(400).json({ error: "Невідомий тип звіту" });
            }
            res.json({ success: true });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Помилка додавання значень" });
        }
    },
);

export default router;
