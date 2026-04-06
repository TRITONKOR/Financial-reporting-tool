import type { BalanceReportRepository } from "../../domain/repositories/BalanceReportRepository";
import type { BalanceValue } from "../../types/tablesInterfaces";

export async function addBalanceReportValues(
    repo: BalanceReportRepository,
    reportId: number,
    values: Omit<BalanceValue, "reportId">[],
) {
    return repo.addValues(reportId, values);
}
