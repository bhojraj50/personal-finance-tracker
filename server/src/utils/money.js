// Money is stored as whole paise, because decimals such as 0.1 + 0.2 do not add up exactly.
export const toPaise = (rupees) => Math.round(rupees * 100);
export const toRupees = (paise) => paise / 100;
