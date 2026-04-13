import type { CompanyReportRepository } from "../../domain/repositories/CompanyReportRepository.ts";

export async function getCompanyReports(repo: CompanyReportRepository) {
    return repo.getAllCompanyReports();
}
