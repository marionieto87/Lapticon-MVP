"use client";

import { useState } from "react";
import { Icon } from "./app/Icon";

/** K1: a password input with a button to see what you typed. */
export function PasswordField({ id, name, autoComplete, minLength, label, hint, show, hide }: {
  id: string; name: string; autoComplete: string; minLength?: number;
  label: string; hint?: string; show: string; hide: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field" htmlFor={id}>{label}
      <span className="pw-wrap">
        <input id={id} name={name} type={visible ? "text" : "password"} autoComplete={autoComplete} minLength={minLength} required />
        <button type="button" className="pw-eye" aria-label={visible ? hide : show} aria-pressed={visible} onClick={() => setVisible(!visible)}>
          <Icon name={visible ? "eyeOff" : "eye"} size={20} />
        </button>
      </span>
      {hint && <small>{hint}</small>}
    </label>
  );
}
