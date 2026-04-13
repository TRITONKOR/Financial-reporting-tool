import { useEffect, useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import type { CreateReportResponse } from "../../../api/types/report";
import "./companyReportsList.css";

const companyRowNames: Record<number, string> = {
    3000: "Кількість років (термін існування)",
    3001: "Градація аналізу прибутків та збитків (0–5)",
    3002: "Найбільша сума отриманого і повернутого кредиту",
    3003: "Сума запитуваного кредиту",
    3004: "Кількість власних коштів в інвестицію",
    3005: "Вартість власного ліквідного майна",
};

const api = new ReportAPI();

export const CompanyReportsList: React.FC = () => {
    const [reports, setReports] = useState<CreateReportResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                setLoading(true);
                const res = await api.getReports("company");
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
            const res = await api.getReportValues("company", reportId);

            if ("error" in res) {
                alert(res.error);
                return;
            }

            const values = res.values;

            const printWindow = window.open("", "_blank");
            if (!printWindow) return;

            const html = `
      <html>
        <head>
          <title>Звіт про компанію #${reportId}</title>
          <style>
            body { font-family: sans-serif; padding: 20px; line-height: 1.6; }
            h2 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            table { border-collapse: collapse; width: 100%; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background: #f4f4f4; font-weight: bold; }
            tr:nth-child(even) { background: #fafafa; }
          </style>
        </head>
        <body>
          <h2>Додаткова інформація про підприємство #${reportId}</h2>
          <p><strong>Дата:</strong> ${reports.find((r) => r.id === reportId)?.reportDate || "—"}</p>
          <table>
            <thead>
              <tr>
                <th>Код</th>
                <th>Назва показника</th>
                <th>Значення</th>
              </tr>
            </thead>
            <tbody>
              ${values
                  .map(
                      (v: any) => `
                <tr>
                  <td>${v.code}</td>
                  <td>${companyRowNames[v.code] || "Показник " + v.code}</td>
                  <td>${v.value}</td>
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
            <h2>Звіти: Додаткова інформація</h2>
            {reports.length === 0 ? (
                <p>Звітів поки немає</p>
            ) : (
                <ul>
                    {reports.map((report) => (
                        <li key={report.id} className="report-item">
                            <span>
                                🏢 {report.companyName} — 📅 {report.reportDate}
                            </span>
                            <div className="actions">
                                <button onClick={() => handlePrint(report.id)}>
                                    🖨️ Друкувати
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
