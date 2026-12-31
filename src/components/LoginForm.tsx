"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/actions/auth";
import { Button } from "./ui/Button";
import { FormMessage } from "./ui/FormMessage";
import { TextField } from "./ui/TextField";

const initialState: LoginState = { email: "" };

export function LoginForm() {
  const [state, submit, pending] = useActionState(signIn, initialState);

  return (
    <form action={submit} className="mt-8 space-y-4">
      <TextField
        label="Adresse e-mail"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.email}
      />
      <TextField
        label="Mot de passe"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <FormMessage error={state.error} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
