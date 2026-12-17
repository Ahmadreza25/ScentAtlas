"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";

interface PasswordInputProps {
  id: string;
  label: string;
  autoComplete: string;
  placeholder?: string;
  error?: string | undefined;
  registration: UseFormRegisterReturn;
  hint?: ReactNode;
}

/** فیلد رمز عبور مشترک ورود/ثبت‌نام با نمایش/مخفی‌سازی و هشدار Caps Lock */
export function PasswordInput({
  id,
  label,
  autoComplete,
  placeholder,
  error,
  registration,
  hint,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const { onBlur, ...registerProps } = registration;

  const syncCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === "function") {
      setCapsLock(event.getModifierState("CapsLock"));
    }
  };

  const errorId = `${id}-error`;
  const capsLockId = `${id}-capslock`;
  const describedBy = error ? errorId : capsLock ? capsLockId : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div dir="ltr" className="relative">
        <Input
          id={id}
          type={showPassword ? "text" : "password"}
          dir="ltr"
          autoComplete={autoComplete}
          className="pr-10 text-start"
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...registerProps}
          onKeyDown={syncCapsLock}
          onKeyUp={syncCapsLock}
          onBlur={(event) => {
            setCapsLock(false);
            onBlur(event);
          }}
        />
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute inset-y-0 end-3 flex items-center rounded-md px-1 transition-colors focus-visible:ring-2 focus-visible:outline-none"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "مخفی کردن رمز" : "نمایش رمز"}
          aria-pressed={showPassword}
          aria-controls={id}
        >
          {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
      {error ? (
        <p id={errorId} className="text-destructive flex items-center gap-1 text-xs">
          <AlertCircle className="size-3 shrink-0" aria-hidden />
          {error}
        </p>
      ) : capsLock ? (
        <p id={capsLockId} aria-live="polite" className="text-muted-foreground flex items-center gap-1 text-xs">
          <AlertCircle className="size-3 shrink-0" aria-hidden />
          Caps Lock فعال است
        </p>
      ) : hint ? (
        <p className="text-muted-foreground text-xs">{hint}</p>
      ) : null}
    </div>
  );
}
