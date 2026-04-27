import { useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import { financeRows } from "../../data/tablesText";
import "./financeForm.css";
import { FinanceRatios } from "./FinanceRatios/FinanceRatios";

const api = new ReportAPI();

const formulas: Record<number, number[]> = {
    2550: [2500, 2505, 2510, 2515, 2520],
    2465: [2350, 2355, 2460],
};

export const FinanceForm: React.FC = () => {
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

    const handleSubmit = async () => {
        try {
            setLoading(true);
            setMessage(null);

            const report = await api.createReport({
                reportDate: new Date().toISOString().split("T")[0],
                companyName: "ТОВ Приклад",
                type: "finance",
            });

            if ("error" in report) {
                setMessage(report.error);
                return;
            }

            const values = financeRows
                .filter((row) => row.code != null)
                .map((row) => {
                    const startInput = document.querySelector<HTMLInputElement>(
                        `input[name="finance-${row.code}-start"]`,
                    );
                    const endInput = document.querySelector<HTMLInputElement>(
                        `input[name="finance-${row.code}-end"]`,
                    );

                    return {
                        code: row.code,
                        startValue: Number(startInput?.value || 0),
                        endValue: Number(endInput?.value || 0),
                    };
                });

            const result = await api.addValues("finance", report.id, values);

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
            <h2>Фінансовийзвіт</h2>

            <div className="form-groups">
                {financeRows.map((row) => (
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
                                        name={`finance-${row.code}-start`}
                                        placeholder="На початок періоду"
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
                                        name={`finance-${row.code}-end`}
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
            <FinanceRatios values={values} />
        </div>
    );
};
