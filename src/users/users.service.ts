import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../db/drizzle.module';
import { type User, users } from '../db/schema';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';

/** Postgres unique-violation error code. */
const PG_UNIQUE_VIOLATION = '23505';

function hasUniqueCode(value: unknown): boolean {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    (value as { code?: unknown }).code === PG_UNIQUE_VIOLATION
  );
}

function isUniqueViolation(error: unknown): boolean {
  // Drizzle wraps driver errors in a DrizzleQueryError; the pg error
  // (with the SQLSTATE code) lives on `.cause`.
  if (hasUniqueCode(error)) {
    return true;
  }
  if (typeof error === 'object' && error !== null && 'cause' in error) {
    return hasUniqueCode((error as { cause?: unknown }).cause);
  }
  return false;
}

@Injectable()
export class UsersService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

  async create(dto: CreateUserDto): Promise<User> {
    try {
      const [user] = await this.db.insert(users).values(dto).returning();
      return user;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(`Email ${dto.email} is already in use`);
      }
      throw error;
    }
  }

  async findAll(): Promise<User[]> {
    return this.db.select().from(users).orderBy(users.createdAt);
  }

  async findOne(id: string): Promise<User> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    try {
      const [user] = await this.db
        .update(users)
        .set({ ...dto, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      if (!user) {
        throw new NotFoundException(`User ${id} not found`);
      }
      return user;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(`Email ${dto.email} is already in use`);
      }
      throw error;
    }
  }
}
