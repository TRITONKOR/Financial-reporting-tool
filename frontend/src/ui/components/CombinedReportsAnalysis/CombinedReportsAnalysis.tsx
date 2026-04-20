import { useEffect, useMemo, useState } from "react";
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

export const CombinedReportsAnalysis: React.FC = () => {
    const [balanceReports, setBalanceReports] = useState<CreateReportResponse[]>(
        [],
    );
    const [financeReports, setFinanceReports] = useState<CreateReportResponse[]>(
        [],
    );
    const [companyReports, setCompanyReports] = useState<CreateReportResponse[]>(
        [],
    );

    const [selectedBalanceId, setSelectedBalanceId] = useState("");
    const [selectedFinanceId, setSelectedFinanceId] = useState("");
    const [selectedCompanyId, setSelectedCompanyId] = useState("");

    const [balanceValues, setBalanceValues] = useState<ValuesRecord>({});
    const [financeValues, setFinanceValues] = useState<ValuesRecord>({});
    const [companyValues, setCompanyValues] = useState<Record<number, number>>({});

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

                const sortByDateDesc = (a: CreateReportResponse, b: CreateReportResponse) =>
                    new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime();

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
            if (!selectedBalanceId || !selectedFinanceId || !selectedCompanyId) {
                return;
            }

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

    const startRatios = calculateRatios(mergedValues, "start");
    const endRatios = calculateRatios(mergedValues, "end");

    const yearsExistence = companyValues[3000] ?? 0;
    const profitLossGrade = companyValues[3001] ?? 0;
    const maxCredit = companyValues[3002] ?? 0;
    const requestedCredit = companyValues[3003] ?? 0;
    const ownFunds = companyValues[3004] ?? 0;
    const liquidAssets = companyValues[3005] ?? 0;

    const K8 = requestedCredit === 0 ? "—" : (maxCredit / requestedCredit).toFixed(4);
    const K10 = requestedCredit === 0 ? "—" : (ownFunds / requestedCredit).toFixed(4);
    const K11 =
        requestedCredit === 0 ? "—" : (liquidAssets / requestedCredit).toFixed(4);
    const hasAllReportsSelected =
        Boolean(selectedBalanceId) &&
        Boolean(selectedFinanceId) &&
        Boolean(selectedCompanyId);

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
                    <h3>Коефіцієнти</h3>
                    <p>
                        K1 Коефіцієнт миттєвої ліквідності: {startRatios.K1.toFixed(2)} |{" "}
                        {endRatios.K1.toFixed(2)}
                    </p>
                    <p>
                        K2 Коефіцієнт поточної ліквідності: {startRatios.K2.toFixed(2)} |{" "}
                        {endRatios.K2.toFixed(2)}
                    </p>
                    <p>
                        K3 Коефіцієнт загальної ліквідності: {startRatios.K3.toFixed(2)} |{" "}
                        {endRatios.K3.toFixed(2)}
                    </p>
                    <p>
                        K4 Коефіцієнт фінансової незалежності: {startRatios.K4.toFixed(2)} |
                        {" "}
                        {endRatios.K4.toFixed(2)}
                    </p>
                    <p>
                        K5 Коефіцієнт маневреності власних коштів: {startRatios.K5.toFixed(2)} |{" "}
                        {endRatios.K5.toFixed(2)}
                    </p>
                    <p>
                        K6 Коефіцієнт рентабельності виробництва: {startRatios.K6.toFixed(2)} |{" "}
                        {endRatios.K6.toFixed(2)}
                    </p>
                    <p>K7 Коефіцієнт діяльності минулих років: {profitLossGrade}</p>
                    <p>
                        K8 Коефіцієнт співвідношення максимального отриманого та
                        запитуваного кредиту: {K8}
                    </p>
                    <p>K9 Критерій терміну існування підприємства: {yearsExistence}</p>
                    <p>
                        K10 Коефіцієнт питомої ваги коштів підприємства у вартості кредитного
                        проекту: {K10}
                    </p>
                    <p>K11 Коефіцієнт наявності власного ліквідного майна: {K11}</p>
                </div>
            )}
        </div>
    );
};
