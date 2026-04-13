import { useState } from "react";
import { ReportAPI } from "../../../api/report/report";
import "./companyForm.css";

const api = new ReportAPI();

export const CompanyForm: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        yearsExistence: "",
        profitLossGrade: "",
        maxCredit: "",
        requestedCredit: "",
        ownFunds: "",
        liquidAssets: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const report = await api.createReport({
                reportDate: new Date().toISOString().split("T")[0],
                companyName: "ТОВ Приклад",
                type: "company",
            });

            if ("error" in report) {
                alert(report.error);
                return;
            }

            const rows = [
                { code: 3000, value: parseFloat(formData.yearsExistence) || 0 },
                {
                    code: 3001,
                    value: parseFloat(formData.profitLossGrade) || 0,
                },
                { code: 3002, value: parseFloat(formData.maxCredit) || 0 },
                {
                    code: 3003,
                    value: parseFloat(formData.requestedCredit) || 0,
                },
                { code: 3004, value: parseFloat(formData.ownFunds) || 0 },
                { code: 3005, value: parseFloat(formData.liquidAssets) || 0 },
            ];

            const result = await api.addValues("company", report.id, rows);

            if ("error" in result) {
                alert("Помилка при збереженні значень: " + result.error);
            } else {
                alert("Звіт успішно збережено!");
            }
        } catch (err) {
            console.error(err);
            alert("Сталася непередбачувана помилка");
        } finally {
            setLoading(false);
        }
    };

    const sk = parseFloat(formData.maxCredit) || 0;
    const s = parseFloat(formData.requestedCredit) || 0;
    const k = parseFloat(formData.ownFunds) || 0;
    const m = parseFloat(formData.liquidAssets) || 0;

    const K8 = s !== 0 ? (sk / s).toFixed(4) : "—";
    const K10 = s !== 0 ? (k / s).toFixed(4) : "—";
    const K11 = s !== 0 ? (m / s).toFixed(4) : "—";

    return (
        <div className="form-box">
            <h2>Додаткова інформація про підприємство</h2>
            <div className="form-groups">
                <div className="form-group">
                    <label>Кількість років (термін існування)</label>
                    <input
                        type="number"
                        name="yearsExistence"
                        value={formData.yearsExistence}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Градація аналізу прибутків та збитків (0–5)</label>
                    <input
                        type="number"
                        name="profitLossGrade"
                        min="0"
                        max="5"
                        value={formData.profitLossGrade}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>
                        Найбільша сума отриманого і повернутого кредиту
                    </label>
                    <input
                        type="number"
                        name="maxCredit"
                        value={formData.maxCredit}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Сума запитуваного кредиту</label>
                    <input
                        type="number"
                        name="requestedCredit"
                        value={formData.requestedCredit}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Кількість власних коштів в інвестицію</label>
                    <input
                        type="number"
                        name="ownFunds"
                        value={formData.ownFunds}
                        onChange={handleChange}
                    />
                </div>

                <div className="form-group">
                    <label>Вартість власного ліквідного майна</label>
                    <input
                        type="number"
                        name="liquidAssets"
                        value={formData.liquidAssets}
                        onChange={handleChange}
                    />
                </div>
            </div>

            <button onClick={handleSave} disabled={loading}>
                {loading ? "Збереження..." : "Зберегти"}
            </button>

            <div className="ratios">
                <h3>Коефіцієнти</h3>

                <div>
                    <p>
                        K7 Коефіцієнт діяльності минулих років:{" "}
                        {formData.profitLossGrade}{" "}
                    </p>
                    <p>K8 Коефіцієнт загальної ліквідності: {K8} </p>
                    <p>
                        K9 Критерій термін існування підприємства:{" "}
                        {formData.yearsExistence}{" "}
                    </p>
                    <p>
                        K10 Коефіцієнт питомої ваги коштів підприємства у
                        вартості кредитного проекту: {K10}
                    </p>
                    <p>
                        K11 Коефіцієнт наявності власного ліквідного майна:{" "}
                        {K11}{" "}
                    </p>
                </div>
            </div>
        </div>
    );
};
