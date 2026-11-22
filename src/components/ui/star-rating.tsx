"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "cn";
import { toFaDigits } from "@/lib/format";

const ratings = [1, 2, 3, 4, 5] as const;

interface StarRatingProps {
  /** نام گروه رادیویی — در هر فرم یکتا باشد */
  name: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** نمایش «(اختیاری)» کنار عنوان */
  optional?: boolean;
  /** شناسه متن راهنما یا خطا برای screen reader */
  describedBy?: string;
}

/** امتیازدهی ستاره‌ای با radio group بومی برای دسترس‌پذیری کامل */
export function StarRating({ name, value, onChange, disabled, optional, describedBy }: StarRatingProps) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <fieldset className="space-y-2" disabled={disabled} aria-describedby={describedBy}>
      <legend className="text-sm font-medium">
        امتیاز شما {optional ? <span className="text-muted-foreground font-normal">(اختیاری)</span> : null}
      </legend>
      <div className="flex items-center gap-1">
        <div className="flex gap-0.5" onMouseLeave={() => setHovered(0)}>
          {ratings.map((rating) => (
            <label key={rating} className="cursor-pointer" onMouseEnter={() => setHovered(rating)}>
              <input
                type="radio"
                name={name}
                value={rating}
                checked={value === rating}
                onChange={() => onChange(rating)}
                className="peer sr-only"
              />
              <span className="peer-focus-visible:ring-ring/60 block rounded-md p-1 transition-colors peer-focus-visible:ring-2">
                <Star
                  aria-hidden
                  className={cn(
                    "size-6 transition-colors",
                    rating <= active ? "fill-brand-from text-brand-from" : "text-muted-foreground/40",
                  )}
                />
              </span>
              <span className="sr-only">{rating} ستاره</span>
            </label>
          ))}
        </div>
        <span className="text-muted-foreground min-w-10 text-xs" aria-live="polite">
          {value > 0 ? `${toFaDigits(value)} از ۵` : "بدون امتیاز"}
        </span>
      </div>
    </fieldset>
  );
}
