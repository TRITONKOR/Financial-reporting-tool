import { CompanyReportRepository } from "../../domain/repositories/CompanyReportRepository.ts";
import type { CompanyValue } from "../../types/tablesInterfaces";

export async function addCompanyReportValues(
    repo: CompanyReportRepository,
    reportId: number,
    values: Omit<CompanyValue, "reportId">[],
) {
    return repo.addValues(reportId, values);
}
