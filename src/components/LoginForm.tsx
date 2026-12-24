"use client";

import { useActionState, useState } from "react";
import { sendLoginEmail, verifyLoginCode, type LoginState } from "@/actions/auth";
import { Button } from "./ui/Button";
import { FormMessage } from "./ui/FormMessage";
import { TextField } from "./ui/TextField";

const initialState: LoginState = { step: "email", email: "" };

export function LoginForm() {
  const [emailState, sendEmail, sending] = useActionState(sendLoginEmail, initialState);
  const [codeState, verifyCode, verifying] = useActionState(verifyLoginCode, initialState);
  // The state the user chose to leave by clicking "Changer d'adresse". A new answer from
  // sendLoginEmail is a new object, so the code step comes back automatically.
  const [dismissedState, setDismissedState] = useState<LoginState | null>(null);

  const showCodeStep = emailState.step === "code" && emailState !== dismissedState;

  if (!showCodeStep) {
    return (
      <form action={sendEmail} className="mt-8 space-y-4">
        <TextField
          label="Adresse e-mail"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={emailState.email}
        />
        <FormMessage error={emailState.error} />
        <Button type="submit" disabled={sending} className="w-full">
          {sending ? "Envoi…" : "Recevoir un code"}
        </Button>
      </form>
    );
  }

  return (
    <form action={verifyCode} className="mt-8 space-y-4">
      <FormMessage message={emailState.message} />
      <input type="hidden" name="email" value={emailState.email} />
      <TextField
        label="Code reçu par e-mail"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]*"
        required
        autoFocus
        className="text-center text-2xl tracking-[0.4em]"
      />
      <FormMessage error={codeState.error} />
      <Button type="submit" disabled={verifying} className="w-full">
        {verifying ? "Vérification…" : "Se connecter"}
      </Button>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Depuis un navigateur, tu peux aussi simplement cliquer le lien de l&apos;e-mail.
      </p>
      <Button
        type="button"
        variant="ghost"
        className="w-full"
        onClick={() => setDismissedState(emailState)}
      >
        Changer d&apos;adresse ou renvoyer l&apos;e-mail
      </Button>
    </form>
  );
}
