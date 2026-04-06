import type {
    BalanceReport,
    BalanceRow,
    BalanceValue,
} from "../../types/tablesInterfaces.ts";

export interface BalanceReportRepository {
    getAllBalanceReports(): Promise<BalanceReport[]>;

    getBalanceRows(): Promise<BalanceRow[]>;

    getBalanceValues(reportId: number): Promise<BalanceValue[]>;
    create(report: Omit<BalanceReport, "id">): Promise<BalanceReport>;

    addValues(
        reportId: number,
        values: Omit<BalanceValue, "reportId">[],
    ): Promise<void>;

    getValues(reportId: number): Promise<BalanceValue[]>;
}
