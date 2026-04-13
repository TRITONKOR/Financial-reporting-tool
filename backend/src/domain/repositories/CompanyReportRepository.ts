import type {
    CompanyReport,
    CompanyRow,
    CompanyValue,
} from "../../types/tablesInterfaces.ts";

export interface CompanyReportRepository {
    getAllCompanyReports(): Promise<CompanyReport[]>;

    getCompanyRows(): Promise<CompanyRow[]>;

    getCompanyValues(reportId: number): Promise<CompanyValue[]>;
    create(report: Omit<CompanyReport, "id">): Promise<CompanyReport>;

    addValues(
        reportId: number,
        values: Omit<CompanyValue, "reportId">[],
    ): Promise<void>;

    getValues(reportId: number): Promise<CompanyValue[]>;
}
