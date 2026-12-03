import { MENTOR_APPLICATION_MIN_AGE } from "../../constants/values";
import type { WorkExperienceValues } from "../../types/mentorApplication";

export type Step = 1 | 2 | 3;
export type FormErrors = Record<string, string>;

export const STEPS: Step[] = [1, 2, 3];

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
  date.setFullYear(date.getFullYear() - MENTOR_APPLICATION_MIN_AGE);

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
    } else if (age < MENTOR_APPLICATION_MIN_AGE) {
      errors.birthDate = `Регистрация возможна только с ${MENTOR_APPLICATION_MIN_AGE} лет`;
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

export const getStep3Errors = (
  generalExperience: string,
  experiences: WorkExperienceValues[],
): FormErrors => {
  const errors: FormErrors = {};

  if (!generalExperience.trim()) {
    errors.generalExperience =
      "Расскажите об опыте, обучении или проектах по направлению";
  }

  experiences.forEach(
    ({ id, company, position, startDate, endDate, isCurrentJob }) => {
      const prefix = id;

      if (!company.trim()) {
        errors[`${prefix}.company`] = "Укажите место работы";
      }

      if (!position.trim()) {
        errors[`${prefix}.position`] = "Укажите должность";
      }

      if (!startDate) {
        errors[`${prefix}.startDate`] = "Укажите начало работы";
      }

      if (!isCurrentJob) {
        if (!endDate) {
          errors[`${prefix}.endDate`] =
            "Укажите конец работы или отметьте «Работаю сейчас»";
        } else if (startDate && endDate < startDate) {
          errors[`${prefix}.endDate`] =
            "Дата окончания не может быть раньше начала";
        }
      }
    },
  );

  return errors;
};
