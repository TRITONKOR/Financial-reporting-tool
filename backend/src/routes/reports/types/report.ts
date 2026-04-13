export interface CreateReportRequest {
    reportDate: string;
    companyName: string;
    type: "balance" | "finance" | "company";
}

export interface CreateReportResponse {
    id: number;
    reportDate: string;
    companyName: string;
    type: "balance" | "finance" | "company";
}

export interface AddReportValuesRequest<T> {
    reportId: number;
    values: T[];
}

export interface AddReportValuesResponse {
    success: boolean;
}

export interface GetReportValuesRequest {
    reportId: number;
}

export interface GetReportValuesResponse<T> {
    values: T[];
}

export interface ErrorResponse {
    error: string;
}
