# ReactHookForm

Using the kit with react-hook-form for validation.

**Use it for:** Input, Select, Textarea, Checkbox, SearchInput and PasswordInput forward their refs, so register() works on them directly. Field shows the error message.

## Example

```tsx
import { useForm } from "react-hook-form";
import { Button, Field, Input, Select, useToast } from "@psbailey/tidewater";

type Values = { name: string; email: string; role: string };

export function ReactHookFormExample() {
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ defaultValues: { role: "editor" } });
  const onSubmit = async (v: Values) => { await new Promise((r) => setTimeout(r, 600)); toast(`Invited ${v.email}`, { tone: "ok" }); };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: "grid", gap: 14, maxWidth: 380 }}>
      <Field label="Name" required error={errors.name?.message}>
        {(id) => <Input id={id} invalid={!!errors.name} {...register("name", { required: "Enter a name" })} />}
      </Field>
      <Field label="Work email" required error={errors.email?.message}>
        {(id) => <Input id={id} type="email" invalid={!!errors.email}
          {...register("email", { required: "Enter an email address", pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: "That is not an email address" } })} />}
      </Field>
      <Field label="Role">
        {(id) => <Select id={id} {...register("role")}><option value="viewer">Viewer</option><option value="editor">Editor</option><option value="owner">Owner</option></Select>}
      </Field>
      <div><Button type="submit" variant="primary" loading={isSubmitting}>Send invite</Button></div>
    </form>
  );
}
```

## Keyboard and accessibility

- Pass invalid={!!errors.x} to the control and error={errors.x?.message} to Field, so the error is linked and announced.
