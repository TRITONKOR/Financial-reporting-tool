import { CompanyReportRepository } from "../../domain/repositories/CompanyReportRepository.ts";
import type { CompanyReport } from "../../types/tablesInterfaces.ts";

export async function createCompanyReport(
    repo: CompanyReportRepository,
    report: Omit<CompanyReport, "id">,
) {
    return repo.create(report);
}
