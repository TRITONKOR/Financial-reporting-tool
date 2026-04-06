import { calculateRatios } from "../../../../utils/balanceCalculations";

type Props = {
    values: Record<number, { start: number; end: number }>;
};

export const FinanceRatios: React.FC<Props> = ({ values }) => {
    const start = calculateRatios(values, "start");
    const end = calculateRatios(values, "end");

    return (
        <div className="ratios">
            <h3>Коефіцієнти</h3>

            <div>
                <p>
                    K6 Коефіцієнт рентабельності виробництва:{" "}
                    {start.K6.toFixed(2)} | {end.K6.toFixed(2)}
                </p>
            </div>
        </div>
    );
};
