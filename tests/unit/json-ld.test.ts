import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "@/components/seo/json-ld";

describe("serializeJsonLd", () => {
  it("escapes a script-closing payload inside strings", () => {
    const output = serializeJsonLd({
      name: "عطر خیلی خوب</script><script>alert(1)</script>",
    });

    expect(output).not.toContain("</script>");
    expect(output).toContain("\\u003C/script\\u003E");
    expect(JSON.parse(output.replace(/\\u003C/g, "<"))).toEqual({
      name: "عطر خیلی خوب</script><script>alert(1)</script>",
    });
  });

  it("escapes <, > and & outside and inside strings", () => {
    expect(serializeJsonLd({ a: "x<y>z&w" })).toBe('{"a":"x\\u003Cy\\u003Ez\\u0026w"}');
  });

  it("escapes U+2028 and U+2029 line separators", () => {
    const output = serializeJsonLd({ a: "left\u2028right\u2029end" });
    expect(output).toBe('{"a":"left\\u2028right\\u2029end"}');
  });

  it("keeps non-ASCII Persian text readable without escaping", () => {
    expect(serializeJsonLd({ name: "دیور ساواج" })).toBe('{"name":"دیور ساواج"}');
  });

  it("round-trips a structured payload equal to the original data", () => {
    const data = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: "عود وود</script>",
      rating: { "@type": "AggregateRating", ratingValue: "4.5" },
    };

    const output = serializeJsonLd(data);
    expect(JSON.parse(output.replace(/\\u003C/g, "<").replace(/\\u003E/g, ">"))).toEqual(data);
  });
});
