import { useEffect, useMemo, useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import { balanceRows } from "../../data/tablesText";
import "./balanceForm.css";
import { BalanceRatios } from "./BalancRatios/BalanceRatios";

const api = new ReportAPI();

const formulas: Record<number, number[]> = {
    1095: [
        1001, 1002, 1005, 1010, 1011, 1012, 1015, 1020, 1030, 1035, 1040, 1045,
        1090,
    ],
    1195: [1110, 1125, 1130, 1135, 1136, 1155, 1160, 1165, 1170, 1190],
    1495: [1400, 1405, 1410, 1415, 1420, 1425, 1430],
    1595: [1500, 1510, 1515, 1520, 1525],
    1695: [1600, 1610, 1615, 1620, 1621, 1625, 1630, 1660, 1665, 1690],
};

export const BalanceForm: React.FC = () => {
    const [values, setValues] = useState<
        Record<number, { start: number; end: number }>
    >({});

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const handleChange = (
        code: number,
        field: "start" | "end",
        value: number,
    ) => {
        setValues((prev) => ({
            ...prev,
            [code]: {
                ...prev[code],
                [field]: value,
            },
        }));
    };

    const formulaCodes = useMemo(() => Object.values(formulas).flat(), []);

    useEffect(() => {
        setValues((prev) => {
            const updated = { ...prev };

            for (const [code, deps] of Object.entries(formulas)) {
                const numCode = Number(code);
                updated[numCode] = {
                    start: deps.reduce((s, c) => s + (prev[c]?.start || 0), 0),
                    end: deps.reduce((s, c) => s + (prev[c]?.end || 0), 0),
                };
            }

            return updated;
        });
    }, [
        // eslint-disable-next-line react-hooks/exhaustive-deps
        formulaCodes.map((c) => values[c]?.start).join(","),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        formulaCodes.map((c) => values[c]?.end).join(","),
    ]);

    const handleSubmit = async () => {
        try {
            setLoading(true);
            setMessage(null);

            const report = await api.createReport({
                reportDate: new Date().toISOString().split("T")[0],
                companyName: "ТОВ Приклад",
                type: "balance",
            });

            if ("error" in report) {
                setMessage(report.error);
                return;
            }

            const rows = balanceRows
                .filter((row) => !row.type && row.code != null)
                .map((row) => ({
                    code: row.code!,
                    startValue: values[row.code!]?.start || 0,
                    endValue: values[row.code!]?.end || 0,
                }));

            const result = await api.addValues("balance", report.id, rows);

            if ("error" in result) {
                setMessage(result.error);
            } else {
                setMessage("Звіт успішно збережено ✅");
            }
        } catch (err: any) {
            setMessage("Сталася помилка при збереженні: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const calculateSum = (codes: number[], field: "start" | "end") => {
        return codes.reduce((sum, code) => {
            return sum + (values[code]?.[field] || 0);
        }, 0);
    };

    return (
        <div className="form-box">
            <h2>Балансовий звіт</h2>

            <div className="form-groups">
                {balanceRows.map((row) => (
                    <div
                        className={`form-group ${row.important ? "important" : ""}`}
                        key={row.code}
                    >
                        {row.type === true && (
                            <span className="type-indicator">{row.name}</span>
                        )}

                        {!row.type && (
                            <>
                                <label>{row.name}</label>
                                <div className="input-group">
                                    <input
                                        type="number"
                                        name={`balance-${row.code}-start`}
                                        placeholder="Початок періоду"
                                        readOnly={row.onlyRead}
                                        value={
                                            row.onlyRead && formulas[row.code!]
                                                ? calculateSum(
                                                      formulas[row.code!],
                                                      "start",
                                                  )
                                                : values[row.code!]?.start || ""
                                        }
                                        onChange={(e) =>
                                            handleChange(
                                                row.code!,
                                                "start",
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                    <input
                                        type="number"
                                        name={`balance-${row.code}-end`}
                                        placeholder="Кінець періоду"
                                        readOnly={row.onlyRead}
                                        value={
                                            row.onlyRead && formulas[row.code!]
                                                ? calculateSum(
                                                      formulas[row.code!],
                                                      "end",
                                                  )
                                                : values[row.code!]?.end || ""
                                        }
                                        onChange={(e) =>
                                            handleChange(
                                                row.code!,
                                                "end",
                                                Number(e.target.value),
                                            )
                                        }
                                    />
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            <button onClick={handleSubmit} disabled={loading}>
                {loading ? "Збереження..." : "Зберегти"}
            </button>

            {message && <p className="status-message">{message}</p>}

            <BalanceRatios values={values} />
        </div>
    );
};
