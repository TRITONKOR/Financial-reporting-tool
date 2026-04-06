import type {
    FinanceReport,
    FinanceRow,
    FinanceValue,
} from "../../types/tablesInterfaces.ts";

export interface FinanceReportRepository {
    getAllFinanceReports(): Promise<FinanceReport[]>;

    getFinanceRows(): Promise<FinanceRow[]>;

    getFinanceValues(reportId: number): Promise<FinanceValue[]>;

    create(report: Omit<FinanceReport, "id">): Promise<FinanceReport>;

    addValues(
        reportId: number,
        values: Omit<FinanceValue, "reportId">[],
    ): Promise<void>;

    getValues(reportId: number): Promise<FinanceValue[]>;
}
