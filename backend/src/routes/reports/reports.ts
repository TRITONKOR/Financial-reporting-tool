import type { Request, Response } from "express";
import { Router } from "express";
import { createBalanceReport } from "../../app/useCases/createBalanceReport.ts";
import { createFinanceReport } from "../../app/useCases/createFinanceReport.ts";
import { getBalanceReports } from "../../app/useCases/getBalanceReports.ts";
import { getBalanceReportValues } from "../../app/useCases/getBalanceReportValues.ts";
import { getFinanceReports } from "../../app/useCases/getFinanceReports.ts";
import { getFinanceReportValues } from "../../app/useCases/getFinanceReportValues.ts";
import { SQLiteBalanceReportRepository } from "../../infra/repositories/SQLiteBalanceReportRepository.ts";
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

// GET /api/reports
router.get(
    "/reports/:type",
    async (
        _req: Request<{ type: "balance" | "finance" }>,
        res: Response<CreateReportResponse[] | ErrorResponse>,
    ) => {
        try {
            const type = _req.params.type;
            const reports =
                type === "balance"
                    ? await getBalanceReports(balanceRepository)
                    : await getFinanceReports(financeRepository);
            res.json(reports.map((r) => ({ ...r, type })));
        } catch {
            res.status(500).json({ error: "Помилка отримання звітів" });
        }
    },
);

router.get(
    "/reports/:type/:id/values",
    async (
        _req: Request<{ id: string; type: "balance" | "finance" }>,
        res: Response<
            | GetReportValuesResponse<{
                  code: number;
                  startValue: number;
                  endValue: number;
              }>
            | ErrorResponse
        >,
    ) => {
        try {
            const type = _req.params.type;
            const reportId = Number(_req.params.id);

            const values =
                type === "balance"
                    ? await getBalanceReportValues(balanceRepository, reportId)
                    : await getFinanceReportValues(financeRepository, reportId);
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
            const newReport =
                type === "balance"
                    ? await createBalanceReport(balanceRepository, {
                          reportDate,
                          companyName,
                      })
                    : await createFinanceReport(financeRepository, {
                          reportDate,
                          companyName,
                      });

            res.status(201).json({ ...newReport, type });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Помилка створення продукту" });
        }
    },
);

router.post(
    "/reports/:type/:id/values",
    async (
        req: Request<
            { id: string; type: "balance" | "finance" },
            {},
            AddReportValuesRequest<{
                code: number;
                startValue: number;
                endValue: number;
            }>
        >,
        res: Response<AddReportValuesResponse | ErrorResponse>,
    ) => {
        try {
            const reportId = Number(req.params.id);
            const type = req.params.type;
            const { values } = req.body;

            if (type === "balance") {
                await balanceRepository.addValues(reportId, values);
            } else {
                await financeRepository.addValues(reportId, values);
            }
            res.json({ success: true });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: "Помилка додавання значень" });
        }
    },
);
export default router;
