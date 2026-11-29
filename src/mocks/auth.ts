import { role } from "./config";
import type { User } from "../api/auth";

const MOCK_USER: Omit<User, "role"> = {
  id: 42,
  name: "Иван",
  last_name: "Иванов",
  date_of_birth: "2004-05-17",
  email: "ivan@example.com",
  phone_number: "+79991234567",
};

export const getMockUser = (): User => ({ ...MOCK_USER, role });
