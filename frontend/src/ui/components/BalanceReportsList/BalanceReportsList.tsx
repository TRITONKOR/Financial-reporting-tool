import { useEffect, useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import type { CreateReportResponse } from "../../../api/types/report";
import "./balanceReportsList.css";

import { balanceRows } from "../../data/tablesText";

const api = new ReportAPI();

export const BalanceReportsList: React.FC = () => {
    const [reports, setReports] = useState<CreateReportResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                setLoading(true);
                const res = await api.getReports("balance");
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
            const res = await api.getReportValues("balance", reportId);

            if ("error" in res) {
                alert(res.error);
                return;
            }

            const values = res.values;

            const merged = values.map((v) => {
                const row = balanceRows.find((r) => r.code === v.code);
                return {
                    code: v.code,
                    name: row?.name ?? "—",
                    startValue: v.startValue,
                    endValue: v.endValue,
                    type: row?.type ?? true,
                };
            });

            const printWindow = window.open("", "_blank");
            if (!printWindow) return;

            const html = `
      <html>
        <head>
          <title>Балансовий звіт #${reportId}</title>
          <style>
            body { font-family: sans-serif; padding: 20px; }
            h2 { margin-bottom: 16px; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #333; padding: 8px; text-align: left; }
            th { background: #f0f0f0; }
            .highlight { background: #ffeeba; } /* виділення для type=false */
          </style>
        </head>
        <body>
          <h2>Балансовий звіт #${reportId}</h2>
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
                <tr class="${m.type ? "" : "highlight"}">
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

            printWindow.document.write(html);
            printWindow.document.close();
            printWindow.print();
        } catch {
            alert("Не вдалося отримати дані для друку");
        }
    };

    if (loading) return <p>Завантаження...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="reports-list">
            <h2>Балансові звіти</h2>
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
