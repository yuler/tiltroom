import { describe, expect, it } from "vitest";
import { SITE_LINKS } from "@/lib/constants";
import {
  privacySections,
  supportFaqs,
  supportLead,
  termsSections,
} from "./legalCopy";

function textOf(sections: { paragraphs: string[] }[]) {
  return sections.flatMap((section) => section.paragraphs).join("\n");
}

describe("Chinese store legal copy", () => {
  it("states that the app collects nothing and keeps motion on the watch", () => {
    const privacy = textOf(privacySections);
    expect(privacy).toContain("不会收集");
    expect(privacy).toContain("不离开设备");
    expect(privacy).toContain(SITE_LINKS.supportEmail);
  });

  it("describes a free watch-only game without purchases", () => {
    const terms = textOf(termsSections);
    expect(terms).toContain("没有内购");
    expect(terms).toContain("Watch-only");
    expect(supportLead).toContain("100 关");
  });

  it("tells reviewers how to install on Apple Watch", () => {
    const install = supportFaqs.find((item) => item.q.includes("装到"));
    expect(install?.a).toContain("App Store");
    expect(install?.a).toContain("watchOS 10");
  });
});
