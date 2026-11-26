import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { CircleCheck, CircleDashed, Rocket, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackForm } from "@/modules/feedback/components/feedback-form";
import { splitParagraphs } from "@/modules/about/lib/content";
import { siteConfig } from "@/lib/site-config";
import { getAboutContent } from "@backend/repositories/site-pages";

const roadmapIcons: LucideIcon[] = [CircleCheck, Rocket, CircleDashed, Sparkles];

export function generateMetadata(): Metadata {
  const content = getAboutContent();

  return {
    title: content.seoTitle || "درباره ما",
    description:
      content.seoDescription ||
      `درباره ${siteConfig.name}؛ پروژه‌ای برای آشنایی فارسی‌زبانان با دنیای عطر و رایحه و به‌زودی فروشگاه آنلاین عطر.`,
    alternates: { canonical: "/about" },
  };
}

export default function AboutPage() {
  const content = getAboutContent();
  const introParagraphs = splitParagraphs(content.intro);

  return (
    <div className="w-full px-6 py-12">
      <header className="mb-10">
        <Badge variant="secondary" className="mb-4 gap-1.5">
          <Sparkles className="size-3" aria-hidden />
          {content.badge}
        </Badge>
        <h1 className="text-3xl font-black sm:text-4xl">{content.title}</h1>
      </header>

      <div className="text-muted-foreground space-y-5 leading-8">
        {introParagraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {content.roadmap.length > 0 ? (
        <section className="mt-12" aria-label={content.roadmapTitle}>
          <h2 className="mb-6 text-2xl font-black">{content.roadmapTitle}</h2>
          <div className="space-y-4">
            {content.roadmap.map((item, index) => {
              const Icon = roadmapIcons[index % roadmapIcons.length];
              return (
                <Card key={`${item.phase}-${index}`}>
                  <CardHeader className="flex items-center gap-3">
                    <span className="from-brand-from to-brand-to flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="flex-1">
                      <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                        {item.phase} — {item.title}
                        <Badge variant={item.statusVariant}>{item.status}</Badge>
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm leading-6">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-12" aria-label={content.techTitle}>
        <h2 className="mb-6 text-2xl font-black">{content.techTitle}</h2>
        <p className="text-muted-foreground mb-4 text-sm">{content.currentStackNote}</p>
        <div className="flex flex-wrap gap-2">
          {content.currentStack.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
        </div>
        <p className="text-muted-foreground mt-8 mb-4 text-sm">{content.upcomingStackNote}</p>
        <div className="flex flex-wrap gap-2">
          {content.upcomingStack.map((tech) => (
            <Badge key={tech} variant="outline" className="text-muted-foreground">
              {tech} *
            </Badge>
          ))}
        </div>
        {content.upcomingNote ? (
          <p className="text-muted-foreground mt-3 text-xs">{content.upcomingNote}</p>
        ) : null}
      </section>

      <section className="mt-12" aria-labelledby="feedback-title">
        <div className="mb-6">
          <h2 id="feedback-title" className="text-2xl font-black">
            {content.feedbackTitle}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm leading-6">{content.feedbackDescription}</p>
        </div>
        <Card>
          <CardContent>
            <FeedbackForm />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
