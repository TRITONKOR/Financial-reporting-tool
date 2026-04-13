import axios, { type AxiosInstance } from "axios";
import type {
    AddReportValuesRequest,
    AddReportValuesResponse,
    CreateReportRequest,
    CreateReportResponse,
    ErrorResponse,
    GetReportValuesResponse,
} from "../types/report";

export class ReportAPI {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: "http://localhost:3000/api",
            headers: {
                "Content-Type": "application/json",
            },
        });
    }

    async getReports(
        type: "balance" | "finance" | "company",
    ): Promise<CreateReportResponse[] | ErrorResponse> {
        const res = await this.client.get<
            CreateReportResponse[] | ErrorResponse
        >(`/reports/${type}`);
        return res.data;
    }

    async createReport(
        report: CreateReportRequest,
    ): Promise<CreateReportResponse | ErrorResponse> {
        const res = await this.client.post<
            CreateReportResponse | ErrorResponse
        >("/reports", report);
        return res.data;
    }

    async addValues<
        T extends {
            code: number;
            startValue?: number;
            endValue?: number;
            value?: number;
        },
    >(
        type: "balance" | "finance" | "company",
        reportId: number,
        values: AddReportValuesRequest<T>["values"],
    ): Promise<AddReportValuesResponse | ErrorResponse> {
        const res = await this.client.post<
            AddReportValuesResponse | ErrorResponse
        >(`/reports/${type}/${reportId}/values`, { reportId, values });
        return res.data;
    }

    async getReportValues(
        type: "balance" | "finance" | "company",
        reportId: number,
    ): Promise<
        | GetReportValuesResponse<
              | { code: number; startValue: number; endValue: number }
              | { code: number; value: number }
          >
        | ErrorResponse
    > {
        const res = await this.client.get<
            | GetReportValuesResponse<
                  | { code: number; startValue: number; endValue: number }
                  | { code: number; value: number }
              >
            | ErrorResponse
        >(`/reports/${type}/${reportId}/values`);
        return res.data;
    }
}
