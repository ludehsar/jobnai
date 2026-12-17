---
name: forms
description: House rules for forms in jobnai. Use whenever creating, changing or reviewing any form, input, submit button or form server action in this repo, including sign-in, search, filters, settings, CV and job application forms. Always React Hook Form with a Zod resolver, and a submit button that is disabled with a spinner while saving.
---

# Forms in jobnai

`apps/web/src/components/sign-in.tsx` is the reference. Copy its structure.

## Always

1. **React Hook Form + Zod.** `useForm({ resolver: zodResolver(schema), defaultValues })`.
   No `useState` per field and no hand-written validation.
2. **One schema, checked twice.** Put the Zod schema where both sides can import it
   (`packages/core/src/<area>/index.ts`). The form uses it for quick feedback, and the
   server action runs `schema.safeParse(input)` again. Never trust the browser's check.
   Write the messages in the schema, and say how to fix the problem.
3. **`<SubmitButton>`** from `@/components/submit-button`, with
   `pending={isSubmitting}` and a `pendingText` that says what is happening
   ("Saving your CV…"). It disables itself and shows the spinner.
4. **Busy means busy.** While submitting, also disable the form's other actions, and use
   `readOnly` or `disabled` on its fields.
5. **shadcn fields.** `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, with
   `data-invalid` on the field and `aria-invalid` on the control.

```tsx
const form = useForm({ resolver: zodResolver(schema), defaultValues: { name: "" } });
const { isSubmitting } = useFormState({ control: form.control });

const submit = form.handleSubmit(async (values) => {
  const result = await save(values).catch(() => ({ error: offline }));
  if (result.error) form.setError("name", { message: result.error }, { shouldFocus: true });
});

<form onSubmit={submit} noValidate>
  <Controller
    control={form.control}
    name="name"
    render={({ field, fieldState }) => (
      <Field data-invalid={fieldState.invalid}>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input {...field} id="name" readOnly={isSubmitting} aria-invalid={fieldState.invalid} />
        <FieldError errors={[fieldState.error]} />
      </Field>
    )}
  />
  <SubmitButton pending={isSubmitting} pendingText="Saving…">Save</SubmitButton>
</form>
```

## Watch out for

- The React Compiler is on. Read state with `Controller`, `useFormState` and `useWatch`.
  `form.watch()` and `form.formState` can go stale.
- Disabling a focused field drops the cursor. Put it back once the form is idle.
- Server actions return `{ error?: string }` for problems people can fix. Catch rejected
  calls too, since the network can fail.

## The one exception

A button with no fields, such as Sign out, can be `<form action={serverAction}>` with
`<SubmitButton pendingText="…">`, which picks up the pending state by itself.

## Before finishing

Look for what would make the form nicer to use, and do the small things: keep what was typed
after an error or a reload, focus the field that needs attention, set `autoComplete` and
`inputMode`, accept messy pastes, and submit by itself when the last input is obvious.
Suggest bigger ideas instead of building them. Try it with the keyboard and at phone width.
