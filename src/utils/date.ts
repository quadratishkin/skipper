const toDateValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const getToday = (): string => toDateValue(new Date());

export const getCurrentMonth = (): string => {
  const date = new Date();

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

export const getMaxBirthDate = (minAge: number): string => {
  const date = new Date();

  date.setFullYear(date.getFullYear() - minAge);

  return toDateValue(date);
};
