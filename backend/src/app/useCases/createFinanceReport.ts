import type { FinanceReportRepository } from "../../domain/repositories/FinanceReportRepository.ts";
import type { FinanceReport } from "../../types/tablesInterfaces.ts";

export async function createFinanceReport(
    repo: FinanceReportRepository,
    report: Omit<FinanceReport, "id">,
) {
    return repo.create(report);
}
