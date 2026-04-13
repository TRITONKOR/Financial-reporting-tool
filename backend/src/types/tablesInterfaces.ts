export interface BalanceReport {
    id: number;
    reportDate: string;
    companyName: string;
}

export interface BalanceRow {
    code: number;
    name: string;
    section: string;
}

export interface BalanceValue {
    reportId: number;
    code: number;
    startValue: number;
    endValue: number;
}

export interface FinanceReport {
    id: number;
    reportDate: string;
    companyName: string;
}

export interface FinanceRow {
    code: number;
    name: string;
    section: string;
}

export interface FinanceValue {
    reportId: number;
    code: number;
    startValue: number;
    endValue: number;
}

export interface CompanyReport {
    id: number;
    reportDate: string;
    companyName: string;
}

export interface CompanyRow {
    code: number;
    name: string;
}

export interface CompanyValue {
    reportId: number;
    code: number;
    value: number;
}
