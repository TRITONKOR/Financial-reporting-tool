import type { CompanyReportRepository } from "../../domain/repositories/CompanyReportRepository.ts";

export async function getCompanyReportValues(
    repo: CompanyReportRepository,
    reportId: number,
) {
    return repo.getValues(reportId);
}
