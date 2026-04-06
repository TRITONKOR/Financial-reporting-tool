import type { BalanceReportRepository } from "../../domain/repositories/BalanceReportRepository.ts";

export async function getBalanceReports(repo: BalanceReportRepository) {
    return repo.getAllBalanceReports();
}
