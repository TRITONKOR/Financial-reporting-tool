type Values = Record<number, { start: number; end: number }>;

const getValue = (
    values: Values,
    code: number,
    field: "start" | "end",
): number => {
    return values[code]?.[field] || 0;
};

export const calculateRatios = (values: Values, field: "start" | "end") => {
    const safeDivide = (a: number, b: number) => (b === 0 ? 0 : a / b);

    const K1 = safeDivide(
        getValue(values, 1160, field) + getValue(values, 1165, field),
        getValue(values, 1695, field),
    );

    const K2 = safeDivide(
        getValue(values, 1125, field) +
            getValue(values, 1155, field) +
            getValue(values, 1160, field) +
            getValue(values, 1165, field),
        getValue(values, 1695, field),
    );

    const K3 = safeDivide(
        getValue(values, 1195, field),
        getValue(values, 1695, field),
    );

    const K4 = safeDivide(
        getValue(values, 1525, field) +
            getValue(values, 1595, field) +
            getValue(values, 1695, field),
        getValue(values, 1495, field),
    );

    const K5 = safeDivide(
        getValue(values, 1495, field) - getValue(values, 1095, field),
        getValue(values, 1495, field),
    );

    const K6 = safeDivide(
        getValue(values, 2350, field),
        getValue(values, 2500, field) +
            getValue(values, 2505, field) +
            getValue(values, 2510, field) +
            getValue(values, 2515, field) +
            getValue(values, 2520, field),
    );

    return { K1, K2, K3, K4, K5, K6 };
};
