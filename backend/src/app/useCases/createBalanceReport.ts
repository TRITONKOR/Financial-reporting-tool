import type { BalanceReportRepository } from "../../domain/repositories/BalanceReportRepository.ts";
import type { BalanceReport } from "../../types/tablesInterfaces.ts";

export async function createBalanceReport(
    repo: BalanceReportRepository,
    report: Omit<BalanceReport, "id">,
) {
    return repo.create(report);
}
