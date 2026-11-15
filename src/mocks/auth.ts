import type { User } from "../api/auth";
import { UserRole } from "../types/user";

export const MOCK_USER: User = {
  id: 42,
  name: "Иван",
  last_name: "Иванов",
  date_of_birth: "2004-05-17",
  email: "ivan@example.com",
  role: UserRole.MENTOR,
  phone_number: "+79991234567",
};

export const getMockUser = (): User => ({ ...MOCK_USER });
