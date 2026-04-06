import { useState } from "react";
import "./companyForm.css";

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

            <button>{loading ? "Збереження..." : "Зберегти"}</button>
        </div>
    );
};
