import type { FinanceReportRepository } from "../../domain/repositories/FinanceReportRepository";
import type { FinanceValue } from "../../types/tablesInterfaces";

export async function addFinanceReportValues(
    repo: FinanceReportRepository,
    reportId: number,
    values: Omit<FinanceValue, "reportId">[],
) {
    return repo.addValues(reportId, values);
}
