import Database from "better-sqlite3";
import path from "node:path";
import type { BalanceReportRepository } from "../../domain/repositories/BalanceReportRepository.ts";
import type {
    BalanceReport,
    BalanceRow,
    BalanceValue,
} from "../../types/tablesInterfaces.ts";

const dbPath = path.join(
    process.env.DATABASE_PATH || process.cwd(),
    "database.db",
);
const db = new Database(dbPath);

db.exec(
    `

CREATE TABLE IF NOT EXISTS balance_reports (
    id INTEGER PRIMARY KEY,
    reportDate TEXT NOT NULL,
    companyName TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS balance_rows (
    code INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    section TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS balance_values (
    id INTEGER PRIMARY KEY,
    reportId INTEGER NOT NULL,
    code INTEGER NOT NULL,
    startValue INTEGER NOT NULL,
    endValue INTEGER NOT NULL,
    FOREIGN KEY (reportId) REFERENCES balance_reports(id),
    FOREIGN KEY (code) REFERENCES balance_rows(code)
);

INSERT OR IGNORE INTO balance_rows (code, name, section) VALUES
(1000, 'Необоротні активи', 'Актив'),
(1001, 'Нематеріальні активи (первісна вартість)', 'Актив'),
(1002, 'Нематеріальні активи (накопичена амортизація)', 'Актив'),
(1005, 'Незавершені капітальні інвестиції', 'Актив'),
(1010, 'Основні засоби', 'Актив'),
(1011, 'Основні засоби (первісна вартість)', 'Актив'),
(1012, 'Основні засоби (знос)', 'Актив'),
(1015, 'Інвестиційна нерухомість', 'Актив'),
(1020, 'Довгострокові біологічні активи', 'Актив'),
(1030, 'Довгострокові фінансові інвестиції', 'Актив'),
(1035, 'Інші фінансові інвестиції', 'Актив'),
(1040, 'Довгострокова дебіторська заборгованість', 'Актив'),
(1045, 'Відстрочені податкові активи', 'Актив'),
(1090, 'Інші необоротні активи', 'Актив'),
(1095, 'Усього за розділом I', 'Актив'),
(1100, 'Оборотні активи', 'Актив'),
(1110, 'Поточні біологічні активи', 'Актив'),
(1125, 'Дебіторська заборгованість за продукцію, товари, роботи, послуги', 'Актив'),
(1130, 'Дебіторська заборгованість за розрахунками (за виданими авансами)', 'Актив'),
(1135, 'Дебіторська заборгованість з бюджетом', 'Актив'),
(1136, 'У тому числі з податку на прибуток', 'Актив'),
(1155, 'Інша поточна дебіторська заборгованість', 'Актив'),
(1160, 'Поточні фінансові інвестиції', 'Актив'),
(1165, 'Гроші та їх еквіваленти', 'Актив'),
(1170, 'Витрати майбутніх періодів', 'Актив'),
(1190, 'Інші оборотні активи', 'Актив'),
(1195, 'Усього за розділом II', 'Актив'),
(1200, 'Необоротні активи, утримувані для продажу', 'Актив'),
(1300, 'Баланс (Актив)', 'Актив'),

(1400, 'Власний капітал', 'Пасив'),
(1405, 'Капітал у дооцінках', 'Пасив'),
(1410, 'Додатковий капітал', 'Пасив'),
(1415, 'Резервний капітал', 'Пасив'),
(1420, 'Нерозподілений прибуток (непокритий збиток)', 'Пасив'),
(1425, 'Неоплачений капітал', 'Пасив'),
(1430, 'Вилучений капітал', 'Пасив'),
(1495, 'Усього за розділом I (Власний капітал)', 'Пасив'),
(1500, 'Довгострокові зобов’язання і забезпечення', 'Пасив'),
(1510, 'Довгострокові кредити банків', 'Пасив'),
(1515, 'Інші довгострокові зобов’язання', 'Пасив'),
(1520, 'Довгострокові забезпечення', 'Пасив'),
(1525, 'Цільове фінансування', 'Пасив'),
(1595, 'Усього за розділом II', 'Пасив'),
(1600, 'Поточні зобов’язання і забезпечення', 'Пасив'),
(1610, 'Поточна кредиторська заборгованість за довгостроковими зобов’язаннями', 'Пасив'),
(1615, 'Поточна кредиторська заборгованість за товари, роботи, послуги', 'Пасив'),
(1620, 'Поточна кредиторська заборгованість за розрахунками з бюджетом', 'Пасив'),
(1621, 'У тому числі з податку на прибуток', 'Пасив'),
(1625, 'Поточна кредиторська заборгованість за розрахунками зі страхування', 'Пасив'),
(1630, 'Поточна кредиторська заборгованість з оплати праці', 'Пасив'),
(1660, 'Поточні забезпечення', 'Пасив'),
(1665, 'Доходи майбутніх періодів', 'Пасив'),
(1690, 'Інші поточні зобов’язання', 'Пасив'),
(1695, 'Усього за розділом III', 'Пасив'),
(1700, 'Зобов’язання, пов’язані з необоротними активами, утримуваними для продажу', 'Пасив'),
(1900, 'Баланс (Пасив)', 'Пасив');
`,
);

export class SQLiteBalanceReportRepository implements BalanceReportRepository {
    async getAllBalanceReports(): Promise<BalanceReport[]> {
        const rows = db.prepare("SELECT * FROM balance_reports").all();
        return rows as BalanceReport[];
    }

    async getBalanceRows() {
        const rows = db.prepare("SELECT * FROM balance_rows").all();
        return rows as BalanceRow[];
    }

    async getBalanceValues(reportId: number) {
        const rows = db
            .prepare("SELECT * FROM balance_values WHERE reportId = ?")
            .all(reportId);
        return rows as BalanceValue[];
    }

    async create(report: Omit<BalanceReport, "id">): Promise<BalanceReport> {
        const result = db
            .prepare(
                "INSERT INTO balance_reports (reportDate, companyName) VALUES (?, ?)",
            )
            .run(report.reportDate, report.companyName);
        return { id: result.lastInsertRowid as number, ...report };
    }

    async addValues(
        reportId: number,
        values: Omit<BalanceValue, "reportId">[],
    ): Promise<void> {
        const insert = db.prepare(
            "INSERT INTO balance_values (reportId, code, startValue, endValue) VALUES (?, ?, ?, ?)",
        );
        const insertMany = db.transaction(
            (values: Omit<BalanceValue, "reportId">[]) => {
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

    async getValues(reportId: number): Promise<BalanceValue[]> {
        const rows = db
            .prepare("SELECT * FROM balance_values WHERE reportId = ?")
            .all(reportId);
        return rows as BalanceValue[];
    }
}
