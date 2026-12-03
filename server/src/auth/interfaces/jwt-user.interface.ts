export interface jwtUser {
  id: number;
  employee_id: string;
  name: string;
  department: string;
  role: 'user' | 'admin';
}
