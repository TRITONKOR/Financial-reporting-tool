import { useEffect, useMemo, useRef, useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import type { CreateReportResponse } from "../../../api/types/report";
import { calculateRatios } from "../../../utils/balanceCalculations";
import "./combinedReportsAnalysis.css";

const api = new ReportAPI();

type PeriodValue = { code: number; startValue: number; endValue: number };
type CompanyValue = { code: number; value: number };

type ValuesRecord = Record<number, { start: number; end: number }>;

const isPeriodValue = (
    value: PeriodValue | CompanyValue,
): value is PeriodValue => {
    return "startValue" in value && "endValue" in value;
};

const isCompanyValue = (
    value: PeriodValue | CompanyValue,
): value is CompanyValue => {
    return "value" in value;
};

const toPeriodRecord = (values: PeriodValue[]): ValuesRecord => {
    return values.reduce<ValuesRecord>((acc, row) => {
        acc[row.code] = {
            start: row.startValue,
            end: row.endValue,
        };
        return acc;
    }, {});
};

const toCompanyRecord = (values: CompanyValue[]): Record<number, number> => {
    return values.reduce<Record<number, number>>((acc, row) => {
        acc[row.code] = row.value;
        return acc;
    }, {});
};

const memberK1 = (v: number) => {
    if (v <= 0.2) {
        return 0;
    }

    if (v <= 0.225) {
        return 32 * (5 * v - 1) ** 2;
    }

    if (v < 0.25) {
        return 1 - 50 * (1 - 4 * v) ** 2;
    }

    return 1;
};

const memberK2 = (v: number) => {
    if (v <= 0.5) return 0;
    if (v <= 0.75) return 2 * (2 * v - 1) ** 2;
    if (v < 1.0) return 1 - 8 * (1 - v) ** 2;
    return 1;
};

const memberK3 = (v: number) => {
    if (v <= 1.0) return 0;
    if (v <= 1.75) return (4 * (v - 1)) / 3;
    if (v < 2.5) return (10 - 4 * v) / 3;
    return 0;
};

const memberK4 = (v: number) => {
    if (v <= 0) return 0;
    if (v <= 1.0) return v;
    if (v < 2.0) return 2 - v;
    return 0;
};

const memberK5 = (v: number) => {
    if (v <= 0) return 0;
    if (v <= 0.5) return 2 * v;
    if (v < 1.0) return 2 - 2 * v;
    return 0;
};

const memberK6 = (v: number) => {
    if (v <= 0.05) return 0;
    if (v <= 0.075) return 2 * (20 * v - 1) ** 2;
    if (v < 0.1) return 1 - 8 * (1 - 10 * v) ** 2;
    return 1;
};

const memberK7 = (v: number): number => {
    if (v <= 1) return 0;
    if (v <= 3) return (v - 1) ** 2 / 8;
    if (v < 5) return 1 - (5 - v) ** 2 / 8;
    return 1;
};

const memberK8 = (v: number) => {
    if (v <= 0.8) return 0;
    if (v <= 0.9) return 2 * (5 * v - 4) ** 2;
    if (v < 1) return 1 - 2 * (5 - 5 * v) ** 2;
    return 1;
};

const memberK9 = (v: number) => {
    if (v <= 1) return 0;
    if (v <= 3) return (v - 1) ** 2 / 8;
    if (v < 5) return 1 - (5 - v) ** 2 / 8;
    return 1;
};

const memberK10 = (v: number) => {
    if (v <= 0.2) return 0;
    if (v < 0.4) return 5 * v - 1;
    return 1;
};

const memberK11 = (v: number) => {
    if (v <= 0.25) return 0;
    if (v <= 0.625) return (2 * (4 * v - 1) ** 2) / 9;
    if (v < 1) return v / 1 - (32 * (1 - v) ** 2) / 9;
    return 1;
};

interface CriterionRow {
    group: string;
    groupRowSpan: number;
    criterion: string;
    name: string;
    getValue: (ctx: AnalysisContext) => number | string;
    getMembership: (ctx: AnalysisContext) => number | string;
}

interface AnalysisContext {
    endRatios: ReturnType<typeof calculateRatios>;
    yearsExistence: number;
    profitLossGrade: number;
    K8: number | null;
    K10: number | null;
    K11: number | null;
}

const criteriaRows: CriterionRow[] = [
    {
        group: "G₁ – показники фінансової стійкості",
        groupRowSpan: 5,
        criterion: "K₁",
        name: "Коефіцієнт миттєвої ліквідності",
        getValue: (ctx) => ctx.endRatios.K1,
        getMembership: (ctx) => memberK1(ctx.endRatios.K1),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₂",
        name: "Коефіцієнт поточної ліквідності",
        getValue: (ctx) => ctx.endRatios.K2,
        getMembership: (ctx) => memberK2(ctx.endRatios.K2),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₃",
        name: "Коефіцієнт загальної ліквідності",
        getValue: (ctx) => ctx.endRatios.K3,
        getMembership: (ctx) => memberK3(ctx.endRatios.K3),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₄",
        name: "Коефіцієнт фінансової незалежності",
        getValue: (ctx) => ctx.endRatios.K4,
        getMembership: (ctx) => memberK4(ctx.endRatios.K4),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₅",
        name: "Коефіцієнт маневреності власних коштів",
        getValue: (ctx) => ctx.endRatios.K5,
        getMembership: (ctx) => memberK5(ctx.endRatios.K5),
    },
    {
        group: "G₂ – аналіз прибутків та збитків",
        groupRowSpan: 3,
        criterion: "K₆",
        name: "Коефіцієнт рентабельності виробництва",
        getValue: (ctx) => ctx.endRatios.K6,
        getMembership: (ctx) => memberK6(ctx.endRatios.K6),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₇",
        name: "Коефіцієнт діяльності минулих років",
        getValue: (ctx) => ctx.profitLossGrade,
        getMembership: (ctx) => memberK7(ctx.profitLossGrade),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₈",
        name: "Коефіцієнт найбільшої суми раніше повернутого кредиту",
        getValue: (ctx) => (ctx.K8 === null ? "—" : ctx.K8),
        getMembership: (ctx) => (ctx.K8 === null ? "—" : memberK8(ctx.K8)),
    },
    {
        group: "G₃ – ефективність управління підприємством",
        groupRowSpan: 3,
        criterion: "K₉",
        name: "Термін існування підприємства",
        getValue: (ctx) => ctx.yearsExistence,
        getMembership: (ctx) => memberK9(ctx.yearsExistence),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₁₀",
        name: "Коефіцієнт питомої ваги коштів підприємства у вартості кредитного проекту",
        getValue: (ctx) => (ctx.K10 === null ? "—" : ctx.K10),
        getMembership: (ctx) => (ctx.K10 === null ? "—" : memberK10(ctx.K10)),
    },
    {
        group: "",
        groupRowSpan: 0,
        criterion: "K₁₁",
        name: "Коефіцієнт наявності власного ліквідного майна",
        getValue: (ctx) => (ctx.K11 === null ? "—" : ctx.K11),
        getMembership: (ctx) => (ctx.K11 === null ? "—" : memberK11(ctx.K11)),
    },
];

const fmt = (v: number | string, digits = 2) =>
    typeof v === "number" ? v.toFixed(digits) : v;

const buildPrintHtml = (
    tableHtml: string,
    companyName: string,
    date: string,
) => `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <title>Таблиця критеріїв — ${companyName}</title>
  <style>
    @page { margin: 20mm; }
    body { font-family: Arial, sans-serif; font-size: 12px; color: #000; }
    h2 { text-align: center; margin-bottom: 4px; font-size: 15px; }
    p.subtitle { text-align: center; margin: 0 0 14px; color: #555; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #333; padding: 6px 8px; text-align: center; }
    th { background: #1e3a5f; color: #fff; font-size: 11px; }
    td.group-cell { font-style: italic; font-weight: 600; background: #eef2f8; }
    td.name-cell { text-align: left; }
    td.value-cell, td.membership-cell { font-family: monospace; }
    .membership-badge { font-weight: bold; }
  </style>
</head>
<body>
  <h2>Таблиця критеріїв та функцій належності</h2>
  <p class="subtitle">${companyName} · ${date}</p>
  ${tableHtml}
</body>
</html>`;

export const CombinedReportsAnalysis: React.FC = () => {
    const tableRef = useRef<HTMLTableElement>(null);

    const [balanceReports, setBalanceReports] = useState<
        CreateReportResponse[]
    >([]);
    const [financeReports, setFinanceReports] = useState<
        CreateReportResponse[]
    >([]);
    const [companyReports, setCompanyReports] = useState<
        CreateReportResponse[]
    >([]);

    const [selectedBalanceId, setSelectedBalanceId] = useState("");
    const [selectedFinanceId, setSelectedFinanceId] = useState("");
    const [selectedCompanyId, setSelectedCompanyId] = useState("");

    const [balanceValues, setBalanceValues] = useState<ValuesRecord>({});
    const [financeValues, setFinanceValues] = useState<ValuesRecord>({});
    const [companyValues, setCompanyValues] = useState<Record<number, number>>(
        {},
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                setLoading(true);
                setError(null);

                const [balanceRes, financeRes, companyRes] = await Promise.all([
                    api.getReports("balance"),
                    api.getReports("finance"),
                    api.getReports("company"),
                ]);

                if (
                    "error" in balanceRes ||
                    "error" in financeRes ||
                    "error" in companyRes
                ) {
                    const message =
                        ("error" in balanceRes && balanceRes.error) ||
                        ("error" in financeRes && financeRes.error) ||
                        ("error" in companyRes && companyRes.error) ||
                        "Не вдалося завантажити звіти";
                    setError(message);
                    return;
                }

                const sortByDateDesc = (
                    a: CreateReportResponse,
                    b: CreateReportResponse,
                ) =>
                    new Date(b.reportDate).getTime() -
                    new Date(a.reportDate).getTime();

                setBalanceReports([...balanceRes].sort(sortByDateDesc));
                setFinanceReports([...financeRes].sort(sortByDateDesc));
                setCompanyReports([...companyRes].sort(sortByDateDesc));
            } catch {
                setError("Не вдалося завантажити звіти");
            } finally {
                setLoading(false);
            }
        };

        fetchReports();
    }, []);

    useEffect(() => {
        const loadSelectedValues = async () => {
            if (!selectedBalanceId || !selectedFinanceId || !selectedCompanyId)
                return;

            try {
                setLoading(true);
                setError(null);

                const [balanceRes, financeRes, companyRes] = await Promise.all([
                    api.getReportValues("balance", Number(selectedBalanceId)),
                    api.getReportValues("finance", Number(selectedFinanceId)),
                    api.getReportValues("company", Number(selectedCompanyId)),
                ]);

                if (
                    "error" in balanceRes ||
                    "error" in financeRes ||
                    "error" in companyRes
                ) {
                    const message =
                        ("error" in balanceRes && balanceRes.error) ||
                        ("error" in financeRes && financeRes.error) ||
                        ("error" in companyRes && companyRes.error) ||
                        "Не вдалося завантажити значення";
                    setError(message);
                    return;
                }

                const balanceRows = balanceRes.values.filter(isPeriodValue);
                const financeRows = financeRes.values.filter(isPeriodValue);
                const companyRows = companyRes.values.filter(isCompanyValue);

                setBalanceValues(toPeriodRecord(balanceRows));
                setFinanceValues(toPeriodRecord(financeRows));
                setCompanyValues(toCompanyRecord(companyRows));
            } catch {
                setError("Не вдалося завантажити значення");
            } finally {
                setLoading(false);
            }
        };

        loadSelectedValues();
    }, [selectedBalanceId, selectedFinanceId, selectedCompanyId]);

    const mergedValues = useMemo(
        () => ({ ...balanceValues, ...financeValues }),
        [balanceValues, financeValues],
    );

    const endRatios = calculateRatios(mergedValues, "end");

    const yearsExistence = companyValues[3000] ?? 0;
    const profitLossGrade = companyValues[3001] ?? 0;
    const maxCredit = companyValues[3002] ?? 0;
    const requestedCredit = companyValues[3003] ?? 0;
    const ownFunds = companyValues[3004] ?? 0;
    const liquidAssets = companyValues[3005] ?? 0;

    const K8: number | null =
        requestedCredit === 0 ? null : maxCredit / requestedCredit;
    const K10: number | null =
        requestedCredit === 0 ? null : ownFunds / requestedCredit;
    const K11: number | null =
        requestedCredit === 0 ? null : liquidAssets / requestedCredit;

    const ctx: AnalysisContext = {
        endRatios,
        yearsExistence,
        profitLossGrade,
        K8,
        K10,
        K11,
    };

    const hasAllReportsSelected =
        Boolean(selectedBalanceId) &&
        Boolean(selectedFinanceId) &&
        Boolean(selectedCompanyId);

    const handlePrint = () => {
        if (!tableRef.current) return;

        const selectedCompany = companyReports.find(
            (r) => String(r.id) === selectedCompanyId,
        );
        const companyName = selectedCompany?.companyName ?? "Підприємство";
        const date = new Date().toLocaleDateString("uk-UA");

        const tableHtml = tableRef.current.outerHTML;
        const html = buildPrintHtml(tableHtml, companyName, date);

        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(html);
        win.document.close();
        win.focus();
        win.print();
    };

    return (
        <div className="combined-analysis">
            <h2>Аналіз за 3 формами</h2>

            <div className="selectors-grid">
                <label>
                    Балансовий звіт
                    <select
                        value={selectedBalanceId}
                        onChange={(e) => setSelectedBalanceId(e.target.value)}
                    >
                        <option value="">Оберіть звіт</option>
                        {balanceReports.map((report) => (
                            <option key={report.id} value={report.id}>
                                {report.reportDate} — {report.companyName}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Фінансовий звіт
                    <select
                        value={selectedFinanceId}
                        onChange={(e) => setSelectedFinanceId(e.target.value)}
                    >
                        <option value="">Оберіть звіт</option>
                        {financeReports.map((report) => (
                            <option key={report.id} value={report.id}>
                                {report.reportDate} — {report.companyName}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Інформація про підприємство
                    <select
                        value={selectedCompanyId}
                        onChange={(e) => setSelectedCompanyId(e.target.value)}
                    >
                        <option value="">Оберіть звіт</option>
                        {companyReports.map((report) => (
                            <option key={report.id} value={report.id}>
                                {report.reportDate} — {report.companyName}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {loading && <p>Завантаження...</p>}
            {error && <p className="analysis-error">{error}</p>}

            {!loading && !error && !hasAllReportsSelected && (
                <p>Оберіть всі 3 форми для виконання розрахунків.</p>
            )}

            {!loading && !error && hasAllReportsSelected && (
                <div className="analysis-results">
                    <div className="results-header">
                        <h3>Таблиця критеріїв та функцій належності</h3>
                        <button className="print-btn" onClick={handlePrint}>
                            🖨️ Друкувати
                        </button>
                    </div>

                    <div className="criteria-table-wrapper">
                        <table className="criteria-table" ref={tableRef}>
                            <thead>
                                <tr>
                                    <th>Група</th>
                                    <th>Критерій</th>
                                    <th>Назва критерію</th>
                                    <th>Оцінка</th>
                                    <th>Функція належності</th>
                                </tr>
                            </thead>
                            <tbody>
                                {criteriaRows.map((row) => {
                                    const value = row.getValue(ctx);
                                    const membership = row.getMembership(ctx);
                                    return (
                                        <tr key={row.criterion}>
                                            {row.groupRowSpan > 0 && (
                                                <td
                                                    className="group-cell"
                                                    rowSpan={row.groupRowSpan}
                                                >
                                                    {row.group}
                                                </td>
                                            )}
                                            <td className="criterion-cell">
                                                {row.criterion}
                                            </td>
                                            <td className="name-cell">
                                                {row.name}
                                            </td>
                                            <td className="value-cell">
                                                {fmt(value)}
                                            </td>
                                            <td className="membership-cell">
                                                <span
                                                    className={`membership-badge ${
                                                        typeof membership ===
                                                        "number"
                                                            ? membership >= 0.75
                                                                ? "badge-high"
                                                                : membership >=
                                                                    0.4
                                                                  ? "badge-mid"
                                                                  : "badge-low"
                                                            : ""
                                                    }`}
                                                >
                                                    {fmt(membership)}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
