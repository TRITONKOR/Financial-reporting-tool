import React, { useState } from "react";
import { BalanceForm } from "../components/BalanceForm/BalanceForm";
import { CompanyForm } from "../components/CompanyForm/CompanyForm";

import { BalanceReportsList } from "../components/BalanceReportsList/BalanceReportsList";
import { CombinedReportsAnalysis } from "../components/CombinedReportsAnalysis/CombinedReportsAnalysis";
import { CompanyReportsList } from "../components/CompanyReportsList/CompanyReportsList";
import { FinanceForm } from "../components/FinanceForm/FinanceForm";
import { FinanceReportsList } from "../components/FinanceReportsList/FinanceReportsList";
import "./mainPage.css";

export const MainPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<
        "balance" | "finance" | "company" | "analysis"
    >("balance");

    return (
        <div>
            <h1>Ведення звітів</h1>

            <div className="tabs">
                <button
                    className={activeTab === "balance" ? "active" : ""}
                    onClick={() => setActiveTab("balance")}
                >
                    Баланс
                </button>

                <button
                    className={activeTab === "finance" ? "active" : ""}
                    onClick={() => setActiveTab("finance")}
                >
                    Фінанси
                </button>

                <button
                    className={activeTab === "company" ? "active" : ""}
                    onClick={() => setActiveTab("company")}
                >
                    Підприємство
                </button>

                <button
                    className={activeTab === "analysis" ? "active" : ""}
                    onClick={() => setActiveTab("analysis")}
                >
                    Розрахунки
                </button>
            </div>

            <div className="form-wrapper">
                {activeTab === "balance" && <BalanceForm />}
                {activeTab === "finance" && <FinanceForm />}
                {activeTab === "company" && <CompanyForm />}
                {activeTab === "analysis" && <CombinedReportsAnalysis />}
            </div>

            <div className="list-wrapper">
                {activeTab === "balance" && <BalanceReportsList />}
                {activeTab === "finance" && <FinanceReportsList />}
                {activeTab === "company" && <CompanyReportsList />}
            </div>
        </div>
    );
};
