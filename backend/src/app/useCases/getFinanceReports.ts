import type { FinanceReportRepository } from "../../domain/repositories/FinanceReportRepository.ts";

export async function getFinanceReports(repo: FinanceReportRepository) {
    return repo.getAllFinanceReports();
}
