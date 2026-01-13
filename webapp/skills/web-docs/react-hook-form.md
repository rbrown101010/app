# React Hook Form

React Hook Form is a performant form library. Use it with zod for schema validation.

## Basic Usage

```tsx
import { useForm } from "react-hook-form"

function ContactForm() {
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = (data: any) => {
    console.log(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("name", { required: "Name is required" })} />
      {errors.name && <span>{errors.name.message}</span>}

      <input {...register("email", { required: "Email is required" })} />
      {errors.email && <span>{errors.email.message}</span>}

      <button type="submit">Submit</button>
    </form>
  )
}
```

## With Zod Validation

```tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  age: z.number().min(18, "Must be at least 18"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

type FormData = z.infer<typeof schema>

function SignupForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    await submitToAPI(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("name")} placeholder="Name" />
      {errors.name && <p className="text-red-500">{errors.name.message}</p>}

      <input {...register("email")} placeholder="Email" />
      {errors.email && <p className="text-red-500">{errors.email.message}</p>}

      <input type="number" {...register("age", { valueAsNumber: true })} />
      {errors.age && <p className="text-red-500">{errors.age.message}</p>}

      <input type="password" {...register("password")} />
      {errors.password && <p className="text-red-500">{errors.password.message}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  )
}
```

## With shadcn/ui Components

```tsx
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

type FormData = z.infer<typeof schema>

function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && (
          <p className="text-sm text-red-500">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password && (
          <p className="text-sm text-red-500">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Logging in..." : "Login"}
      </Button>
    </form>
  )
}
```

## Form State & Methods

```tsx
const {
  register,        // Register input fields
  handleSubmit,    // Form submit handler
  watch,           // Watch field values
  setValue,        // Programmatically set values
  getValues,       // Get current values
  reset,           // Reset form
  trigger,         // Trigger validation
  formState: {
    errors,        // Field errors
    isSubmitting,  // Submitting state
    isValid,       // Form validity
    isDirty,       // Form modified
    dirtyFields,   // Modified fields
  },
} = useForm<FormData>()

// Watch a specific field
const email = watch("email")

// Watch all fields
const allValues = watch()

// Set value programmatically
setValue("email", "new@email.com")

// Reset form
reset()
reset({ email: "default@email.com" })
```

## Controlled Components

For components that don't support `ref` (like custom selects):

```tsx
import { useForm, Controller } from "react-hook-form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

function FormWithSelect() {
  const { control, handleSubmit } = useForm()

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="country"
        control={control}
        rules={{ required: "Country is required" }}
        render={({ field }) => (
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger>
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="us">United States</SelectItem>
              <SelectItem value="uk">United Kingdom</SelectItem>
              <SelectItem value="ca">Canada</SelectItem>
            </SelectContent>
          </Select>
        )}
      />
    </form>
  )
}
```

## Default Values

```tsx
const { register } = useForm({
  defaultValues: {
    name: "John",
    email: "john@example.com",
    notifications: true,
  },
})

// Or async default values
const { register } = useForm({
  defaultValues: async () => {
    const user = await fetchUser()
    return {
      name: user.name,
      email: user.email,
    }
  },
})
```

## Field Arrays (Dynamic Fields)

```tsx
import { useForm, useFieldArray } from "react-hook-form"

function DynamicForm() {
  const { register, control, handleSubmit } = useForm({
    defaultValues: {
      items: [{ name: "" }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input {...register(`items.${index}.name`)} />
          <button type="button" onClick={() => remove(index)}>
            Remove
          </button>
        </div>
      ))}

      <button type="button" onClick={() => append({ name: "" })}>
        Add Item
      </button>

      <button type="submit">Submit</button>
    </form>
  )
}
```

## Common Zod Schemas

```tsx
import { z } from "zod"

// String validations
z.string().min(1, "Required")
z.string().email("Invalid email")
z.string().url("Invalid URL")
z.string().regex(/^[A-Z]/, "Must start with capital")

// Number validations
z.number().min(0, "Must be positive")
z.number().max(100, "Max 100")
z.coerce.number() // Coerce string to number

// Optional and nullable
z.string().optional()
z.string().nullable()
z.string().nullish() // null or undefined

// Enums
z.enum(["admin", "user", "guest"])

// Objects
z.object({
  name: z.string(),
  email: z.string().email(),
})

// Arrays
z.array(z.string())
z.array(z.object({ id: z.number() }))

// Refinements
z.object({
  password: z.string(),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})
```
