import Database from "better-sqlite3";
import path from "node:path";
import type { FinanceReportRepository } from "../../domain/repositories/FinanceReportRepository.ts";
import type {
    FinanceReport,
    FinanceRow,
    FinanceValue,
} from "../../types/tablesInterfaces.ts";

const dbPath = path.join(
    process.env.DATABASE_PATH || process.cwd(),
    "database.db",
);
const db = new Database(dbPath);

db.exec(
    `
DROP TABLE IF EXISTS finance_values;
DROP TABLE IF EXISTS finance_reports;
DROP TABLE IF EXISTS finance_rows;


CREATE TABLE IF NOT EXISTS finance_reports (
    id INTEGER PRIMARY KEY,
    reportDate TEXT NOT NULL,
    companyName TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS finance_rows (
    code INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    section TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS finance_values (
    id INTEGER PRIMARY KEY,
    reportId INTEGER NOT NULL,
    code INTEGER NOT NULL,
    startValue INTEGER NOT NULL,
    endValue INTEGER NOT NULL,
    FOREIGN KEY (reportId) REFERENCES finance_reports(id),
    FOREIGN KEY (code) REFERENCES finance_rows(code)
);



INSERT OR IGNORE INTO finance_rows (code, name, section) VALUES
-- I. ФІНАНСОВІ РЕЗУЛЬТАТИ
(2000, 'Чистий дохід від реалізації продукції (товарів, робіт, послуг)', 'Фінансові результати'),
(2050, 'Собівартість реалізованої продукції (товарів, робіт, послуг)', 'Фінансові результати'),
(2090, 'Валовий прибуток', 'Фінансові результати'),
(2095, 'Валовий збиток', 'Фінансові результати'),
(2120, 'Інші операційні доходи', 'Фінансові результати'),
(2130, 'Адміністративні витрати', 'Фінансові результати'),
(2150, 'Витрати на збут', 'Фінансові результати'),
(2180, 'Інші операційні витрати', 'Фінансові результати'),
(2190, 'Фінансовий результат від операційної діяльності: прибуток', 'Фінансові результати'),
(2195, 'Фінансовий результат від операційної діяльності: збиток', 'Фінансові результати'),
(2200, 'Дохід від участі в капіталі', 'Фінансові результати'),
(2220, 'Інші фінансові доходи', 'Фінансові результати'),
(2240, 'Інші доходи', 'Фінансові результати'),
(2250, 'Фінансові витрати', 'Фінансові результати'),
(2255, 'Втрати від участі в капіталі', 'Фінансові результати'),
(2270, 'Інші витрати', 'Фінансові результати'),
(2290, 'Фінансовий результат до оподаткування: прибуток', 'Фінансові результати'),
(2295, 'Фінансовий результат до оподаткування: збиток', 'Фінансові результати'),
(2300, 'Витрати (дохід) з податку на прибуток', 'Фінансові результати'),
(2305, 'Прибуток (збиток) від припиненої діяльності після оподаткування', 'Фінансові результати'),
(2350, 'Чистий фінансовий результат: прибуток', 'Фінансові результати'),
(2355, 'Чистий фінансовий результат: збиток', 'Фінансові результати'),

-- II. СУКУПНИЙ ДОХІД
(2400, 'Дооцінка (уцінка) необоротних активів', 'Сукупний дохід'),
(2405, 'Дооцінка (уцінка) фінансових інструментів', 'Сукупний дохід'),
(2410, 'Накопичені курсові різниці', 'Сукупний дохід'),
(2415, 'Частка іншого сукупного доходу асоційованих та спільних підприємств', 'Сукупний дохід'),
(2445, 'Інший сукупний дохід', 'Сукупний дохід'),
(2450, 'Інший сукупний дохід до оподаткування', 'Сукупний дохід'),
(2455, 'Податок на прибуток, пов’язаний з іншим сукупним доходом', 'Сукупний дохід'),
(2460, 'Інший сукупний дохід після оподаткування', 'Сукупний дохід'),
(2465, 'Сукупний дохід (сума рядків 2350, 2355 та 2460)', 'Сукупний дохід'),

-- III. ЕЛЕМЕНТИ ОПЕРАЦІЙНИХ ВИТРАТ
(2500, 'Матеріальні затрати', 'Елементи операційних витрат'),
(2505, 'Витрати на оплату праці', 'Елементи операційних витрат'),
(2510, 'Відрахування на соціальні заходи', 'Елементи операційних витрат'),
(2515, 'Амортизація', 'Елементи операційних витрат'),
(2520, 'Інші операційні витрати', 'Елементи операційних витрат'),
(2550, 'Разом', 'Елементи операційних витрат'),

-- IV. РОЗРАХУНОК ПОКАЗНИКІВ ПРИБУТКОВОСТІ АКЦІЙ
(2600, 'Середньорічна кількість простих акцій', 'Показники прибутковості акцій'),
(2605, 'Скоригована середньорічна кількість простих акцій', 'Показники прибутковості акцій'),
(2610, 'Чистий прибуток (збиток) на одну просту акцію', 'Показники прибутковості акцій'),
(2615, 'Скоригований чистий прибуток (збиток) на одну просту акцію', 'Показники прибутковості акцій'),
(2650, 'Дивіденди на одну просту акцію', 'Показники прибутковості акцій');
`,
);

export class SQLiteFinanceReportRepository implements FinanceReportRepository {
    async getAllFinanceReports(): Promise<FinanceReport[]> {
        const rows = db.prepare("SELECT * FROM finance_reports").all();
        return rows as FinanceReport[];
    }

    async getFinanceRows(): Promise<FinanceRow[]> {
        const rows = db.prepare("SELECT * FROM finance_rows").all();
        return rows as FinanceRow[];
    }

    async getFinanceValues(reportId: number): Promise<FinanceValue[]> {
        const rows = db
            .prepare("SELECT * FROM finance_values WHERE reportId = ?")
            .all(reportId);
        return rows as FinanceValue[];
    }

    async create(report: Omit<FinanceReport, "id">): Promise<FinanceReport> {
        const result = db
            .prepare(
                "INSERT INTO finance_reports (reportDate, companyName) VALUES (?, ?)",
            )
            .run(report.reportDate, report.companyName);
        return { id: result.lastInsertRowid as number, ...report };
    }

    async addValues(
        reportId: number,
        values: Omit<FinanceValue, "reportId">[],
    ): Promise<void> {
        const insert = db.prepare(
            "INSERT INTO finance_values (reportId, code, startValue, endValue) VALUES (?, ?, ?, ?)",
        );
        const insertMany = db.transaction(
            (values: Omit<FinanceValue, "reportId">[]) => {
                for (const value of values) {
                    insert.run(
                        reportId,
                        value.code,
                        value.startValue,
                        value.endValue,
                    );
                }
            },
        );
        insertMany(values);
    }

    async getValues(reportId: number): Promise<FinanceValue[]> {
        const rows = db
            .prepare("SELECT * FROM finance_values WHERE reportId = ?")
            .all(reportId);
        return rows as FinanceValue[];
    }
}
