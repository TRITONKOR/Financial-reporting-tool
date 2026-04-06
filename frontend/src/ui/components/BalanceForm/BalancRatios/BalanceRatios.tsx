import { calculateRatios } from "../../../../utils/balanceCalculations";

type Props = {
    values: Record<number, { start: number; end: number }>;
};

export const BalanceRatios: React.FC<Props> = ({ values }) => {
    const start = calculateRatios(values, "start");
    const end = calculateRatios(values, "end");

    return (
        <div className="ratios">
            <h3>Коефіцієнти</h3>

            <div>
                <p>
                    K1 Коефіцієнт миттєвої ліквідності: {start.K1.toFixed(2)} |{" "}
                    {end.K1.toFixed(2)}
                </p>
                <p>
                    K2 Коефіцієнт поточної ліквідності: {start.K2.toFixed(2)} |{" "}
                    {end.K2.toFixed(2)}
                </p>
                <p>
                    K3 Коефіцієнт загальної ліквідності: {start.K3.toFixed(2)} |{" "}
                    {end.K3.toFixed(2)}
                </p>
                <p>
                    K4 Коефіцієнт фінансової незалежності: {start.K4.toFixed(2)}{" "}
                    | {end.K4.toFixed(2)}
                </p>
                <p>
                    K5 Коефіцієнт маневреності власних коштів:{" "}
                    {start.K5.toFixed(2)} | {end.K5.toFixed(2)}
                </p>
            </div>
        </div>
    );
};
