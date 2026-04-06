import type { FinanceReportRepository } from "../../domain/repositories/FinanceReportRepository.ts";

export async function getFinanceReportValues(
    repo: FinanceReportRepository,
    reportId: number,
) {
    return repo.getValues(reportId);
}
