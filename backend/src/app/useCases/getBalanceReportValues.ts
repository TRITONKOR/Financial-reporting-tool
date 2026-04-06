import type { BalanceReportRepository } from "../../domain/repositories/BalanceReportRepository.ts";

export async function getBalanceReportValues(
    repo: BalanceReportRepository,
    reportId: number,
) {
    return repo.getValues(reportId);
}
