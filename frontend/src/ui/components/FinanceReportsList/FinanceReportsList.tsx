import { useEffect, useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import type { CreateReportResponse } from "../../../api/types/report";
import "./financeReportsList.css";

import { financeRows } from "../../data/tablesText";

const api = new ReportAPI();

export const FinanceReportsList: React.FC = () => {
    const [reports, setReports] = useState<CreateReportResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                setLoading(true);
                const res = await api.getReports("finance");
                if ("error" in res) {
                    setError(res.error);
                } else {
                    const sorted = [...res].sort(
                        (a, b) =>
                            new Date(b.reportDate).getTime() -
                            new Date(a.reportDate).getTime(),
                    );
                    setReports(sorted);
                }
            } catch {
                setError("Не вдалося отримати звіти");
            } finally {
                setLoading(false);
            }
        };

        fetchReports();
    }, []);

    const handlePrint = async (reportId: number) => {
        try {
            const res = await api.getReportValues("finance", reportId);

            if ("error" in res) {
                alert(res.error);
                return;
            }

            const values = res.values;

            if (values.length === 0) {
                alert(
                    "Для цього фінансового звіту ще немає збережених значень.",
                );
                return;
            }

            const valuesByCode = new Map(
                values.map((v) => [
                    v.code,
                    { startValue: v.startValue, endValue: v.endValue },
                ]),
            );

            const merged = financeRows
                .filter((row) => row.code != null && !row.type)
                .map((row) => {
                    const value = valuesByCode.get(row.code!);

                    return {
                        code: row.code!,
                        name: row.name,
                        startValue: value?.startValue ?? 0,
                        endValue: value?.endValue ?? 0,
                    };
                })
                .filter((row) => row.startValue !== 0 || row.endValue !== 0);

            if (merged.length === 0) {
                alert("У звіті немає заповнених рядків для друку.");
                return;
            }

            const reportMeta = reports.find((r) => r.id === reportId);

            const html = `
            <html>
                <head>
                    <title>Фінансовий звіт #${reportId}</title>
                    <style>
                        body { font-family: sans-serif; padding: 20px; }
                        h2 { margin-bottom: 8px; }
                        .meta { margin-bottom: 16px; color: #444; }
                        table { border-collapse: collapse; width: 100%; }
                        th, td { border: 1px solid #333; padding: 8px; text-align: left; }
                        th { background: #f0f0f0; }
                    </style>
                </head>
                <body>
                    <h2>Фінансовий звіт #${reportId}</h2>
                    <div class="meta">Дата: ${reportMeta?.reportDate ?? "—"} | Компанія: ${reportMeta?.companyName ?? "—"}</div>
                    <table>
                        <thead>
                            <tr>
                                <th>Код</th>
                                <th>Назва</th>
                                <th>Початкове значення</th>
                                <th>Кінцеве значення</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${merged
                                .map(
                                    (m) => `
                                <tr>
                                    <td>${m.code}</td>
                                    <td>${m.name}</td>
                                    <td>${m.startValue}</td>
                                    <td>${m.endValue}</td>
                                </tr>
                            `,
                                )
                                .join("")}
                        </tbody>
                    </table>
                </body>
            </html>
        `;

            const printWindow = window.open("", "_blank");
            if (!printWindow) return;

            printWindow.document.write(html);
            printWindow.document.close();

            printWindow.onload = () => {
                printWindow.focus();
                printWindow.print();
            };
        } catch {
            alert("Не вдалося отримати дані для друку");
        }
    };

    if (loading) return <p>Завантаження...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="reports-list">
            <h2>Фінансові звіти</h2>
            {reports.length === 0 ? (
                <p>Звітів поки немає</p>
            ) : (
                <ul>
                    {reports.map((report) => (
                        <li key={report.id} className="report-item">
                            <span>
                                📅 {report.reportDate} — {report.companyName}
                            </span>
                            <button onClick={() => handlePrint(report.id)}>
                                Друкувати
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
