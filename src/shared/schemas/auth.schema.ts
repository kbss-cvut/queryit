import * as z from 'zod';

export const loginSchema = z.object({
	username: z.string().trim().min(1).max(100),
	password: z.string().min(1).max(1024),
});

export const createUserSchema = z.object({
	username: z.string().trim().min(3).max(100),
	password: z.string().min(8).max(1024),
});

export type LoginDto = z.infer<typeof loginSchema>;
export type CreateUserDto = z.infer<typeof createUserSchema>;

export interface UserResponseDto {
	id: string;
	username: string;
	createdAt: string;
}
