import Database from "better-sqlite3";
import path from "node:path";
import type { CompanyReportRepository } from "../../domain/repositories/CompanyReportRepository.ts";
import type {
    CompanyReport,
    CompanyRow,
    CompanyValue,
} from "../../types/tablesInterfaces.ts";

const dbPath = path.join(
    process.env.DATABASE_PATH || process.cwd(),
    "database.db",
);
const db = new Database(dbPath);

db.exec(
    `
DROP TABLE IF EXISTS company_values;
DROP TABLE IF EXISTS company_rows;
DROP TABLE IF EXISTS company_reports;

CREATE TABLE IF NOT EXISTS company_reports (
    id INTEGER PRIMARY KEY,
    reportDate TEXT NOT NULL,
    companyName TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS company_rows (
    code INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS company_values (
    id INTEGER PRIMARY KEY,
    reportId INTEGER NOT NULL,
    code INTEGER NOT NULL,
    value INTEGER NOT NULL,
    FOREIGN KEY (reportId) REFERENCES company_reports(id),
    FOREIGN KEY (code) REFERENCES company_rows(code)
);

INSERT OR IGNORE INTO company_rows (code, name) VALUES
(3000, 'Кількість років (термін існування)'),
(3001, 'Градація аналізу прибутків та збитків (0–5)'),
(3002, 'Найбільша сума отриманого і повернутого кредиту'),
(3003, 'Сума запитуваного кредиту'),
(3004, 'Кількість власних коштів в інвестицію'),
(3005, 'Вартість власного ліквідного майна');
`,
);

export class SQLiteCompanyReportRepository implements CompanyReportRepository {
    async getAllCompanyReports(): Promise<CompanyReport[]> {
        const rows = db.prepare("SELECT * FROM company_reports").all();
        return rows as CompanyReport[];
    }

    async getCompanyRows() {
        const rows = db.prepare("SELECT * FROM company_rows").all();
        return rows as CompanyRow[];
    }

    async getCompanyValues(reportId: number) {
        const rows = db
            .prepare("SELECT * FROM company_values WHERE reportId = ?")
            .all(reportId);
        return rows as CompanyValue[];
    }

    async create(report: Omit<CompanyReport, "id">): Promise<CompanyReport> {
        const result = db
            .prepare(
                "INSERT INTO company_reports (reportDate, companyName) VALUES (?, ?)",
            )
            .run(report.reportDate, report.companyName);
        return { id: result.lastInsertRowid as number, ...report };
    }

    async addValues(
        reportId: number,
        values: Omit<CompanyValue, "reportId">[],
    ): Promise<void> {
        const insert = db.prepare(
            "INSERT INTO company_values (reportId, code, value) VALUES (?, ?, ?)",
        );
        const insertMany = db.transaction(
            (values: Omit<CompanyValue, "reportId">[]) => {
                for (const value of values) {
                    insert.run(reportId, value.code, value.value);
                }
            },
        );
        insertMany(values);
    }

    async getValues(reportId: number): Promise<CompanyValue[]> {
        const rows = db
            .prepare("SELECT * FROM company_values WHERE reportId = ?")
            .all(reportId);
        return rows as CompanyValue[];
    }
}
