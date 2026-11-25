"use client";

import { useState } from "react";
import { Images } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface MediaOption {
  url: string;
  name: string;
}

/** انتخاب تصویر از کتابخانه رسانه برای فیلد آدرس تصویر */
export function MediaPicker({
  media,
  onPick,
}: {
  media: MediaOption[];
  onPick: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);

  if (media.length === 0) {
    return (
      <p className="text-muted-foreground text-xs">
        کتابخانه رسانه خالی است؛ از بخش «کتابخانه رسانه» تصویر آپلود کنید.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
        <Images aria-hidden />
        {open ? "بستن کتابخانه" : `انتخاب از کتابخانه (${media.length})`}
      </Button>
      {open ? (
        <ul className="grid max-h-52 grid-cols-4 gap-2 overflow-y-auto rounded-xl border p-2">
          {media.map((item) => (
            <li key={item.url}>
              <button
                type="button"
                onClick={() => {
                  onPick(item.url);
                  setOpen(false);
                }}
                className="hover:border-primary focus-visible:ring-ring block w-full overflow-hidden rounded-lg border outline-none focus-visible:ring-2"
                title={item.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.name} className="h-16 w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
