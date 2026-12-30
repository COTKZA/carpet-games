import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateEmployeeDto } from './create-employee.dto.js';
import { UpdateEmployeeDto } from './update-employee.dto.js';

const invalidFields = async (
  dto: typeof CreateEmployeeDto | typeof UpdateEmployeeDto,
  body: Record<string, unknown>,
) => (await validate(plainToInstance(dto, body))).map((e) => e.property);

describe('employee DTO', () => {
  it.each(['1', '0012', '6730063', ' 6730063 '])(
    'accepts employeeId "%s"',
    async (employeeId) => {
      const body = { employeeId, fullName: 'สมชาย ใจดี' };
      expect(await invalidFields(CreateEmployeeDto, body)).toEqual([]);
      expect(await invalidFields(UpdateEmployeeDto, body)).toEqual([]);
    },
  );

  it.each(['', '67300631', 'EMP001', '673-006', '๖๗๓'])(
    'rejects employeeId "%s"',
    async (employeeId) => {
      const body = { employeeId, fullName: 'สมชาย ใจดี' };
      expect(await invalidFields(CreateEmployeeDto, body)).toEqual([
        'employeeId',
      ]);
      expect(await invalidFields(UpdateEmployeeDto, body)).toEqual([
        'employeeId',
      ]);
    },
  );

  it.each([undefined, '', 'การตลาด'])(
    'accepts department %s',
    async (department) => {
      const body = { employeeId: '1', fullName: 'สมชาย ใจดี', department };
      expect(await invalidFields(CreateEmployeeDto, body)).toEqual([]);
      expect(await invalidFields(UpdateEmployeeDto, body)).toEqual([]);
    },
  );
});
