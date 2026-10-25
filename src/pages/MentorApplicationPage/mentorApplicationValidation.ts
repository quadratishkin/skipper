export type Step = 1 | 2 | 3;
export type FormErrors = Record<string, string>;

export type WorkPeriodValues = {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrentJob: boolean;
};

export const STEPS: Step[] = [1, 2, 3];

const MIN_AGE = 14;

const getAge = (value: string): number => {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return Number.NaN;

  const birthDate = new Date(year, month - 1, day);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();

  const hasBirthdayPassed =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() >= birthDate.getDate());

  if (!hasBirthdayPassed) age -= 1;

  return age;
};

export const getMaxBirthDate = (): string => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - MIN_AGE);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const getCurrentMonth = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
};

export const getStep1Errors = (
  industry: string,
  birthDate: string,
  industryOptions: string[],
): FormErrors => {
  const errors: FormErrors = {};

  if (!industry.trim()) {
    errors.industry = "Выберите отрасль";
  } else if (
    !industryOptions.some(
      (option) => option.toLowerCase() === industry.trim().toLowerCase(),
    )
  ) {
    errors.industry = "Выберите отрасль из списка";
  }

  if (!birthDate) {
    errors.birthDate = "Укажите дату рождения";
  } else {
    const age = getAge(birthDate);

    if (Number.isNaN(age)) {
      errors.birthDate = "Некорректная дата рождения";
    } else if (age < MIN_AGE) {
      errors.birthDate = `Возраст должен быть не меньше ${MIN_AGE} лет`;
    }
  }

  return errors;
};

export const getStep2Errors = (skills: string[]): FormErrors => {
  const errors: FormErrors = {};

  if (skills.length === 0) {
    errors.skills = "Выберите хотя бы один навык";
  }

  return errors;
};

export const getStep3Errors = ({
  company,
  position,
  startDate,
  endDate,
  isCurrentJob,
}: WorkPeriodValues): FormErrors => {
  const errors: FormErrors = {};

  if (!company.trim()) {
    errors.company = "Укажите место работы";
  }

  if (!position.trim()) {
    errors.position = "Укажите должность";
  }

  if (!startDate) {
    errors.startDate = "Укажите начало работы";
  }

  if (!isCurrentJob) {
    if (!endDate) {
      errors.endDate = "Укажите конец работы или отметьте «Работаю сейчас»";
    } else if (startDate && endDate < startDate) {
      errors.endDate = "Дата окончания не может быть раньше начала";
    }
  }

  return errors;
};
