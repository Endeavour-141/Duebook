import {z} from "zod"

const clientSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.email("Enter a valid email")
})

export default clientSchema