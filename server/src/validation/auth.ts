import { z } from "zod"

export const signUpSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.email("Enter a valid email"),
    password: z.string().min(8, "Passwword must be atleast 8 characters")
})

export const loginSchema = z.object({
    email: z.email("Enter a valid email"),
    password: z.string().min(1, "Password is required")
})