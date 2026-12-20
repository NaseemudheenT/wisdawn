import { describe, expect, it } from "vitest";
import { feedLinks, noticeLinks, parseFeed } from "@/lib/notice-parse";

const base = new URL("https://www.example-school.edu/");

describe("school notices", () => {
  it("reads an RSS feed", () => {
    const xml = `<?xml version="1.0"?><rss><channel><item><title><![CDATA[Holiday on 25 December]]></title><link>/news/holiday-25-december</link><pubDate>Mon, 21 Dec 2026 09:00:00 GMT</pubDate></item><item><title>Exam timetable &amp; hall tickets</title><link>https://www.example-school.edu/exams/2026/timetable.pdf</link></item></channel></rss>`;
    const items = parseFeed(xml, base);
    expect(items[0]).toEqual({ title: "Holiday on 25 December", link: "https://www.example-school.edu/news/holiday-25-december", date: "2026-12-21T09:00:00.000Z" });
    expect(items[1].title).toBe("Exam timetable & hall tickets");
  });
  it("finds the feed a home page names", () => {
    expect(feedLinks(`<link type="application/rss+xml" rel="alternate" href="/feed.xml">`, base).map(String)).toEqual(["https://www.example-school.edu/feed.xml"]);
  });
  it("keeps real notices and drops menus, 'view all' links and other sites", () => {
    const html = `
      <a href="/">Home</a><a href="/news">View all news</a><a href="/about">About us</a>
      <a href="/circulars/2026/winter-vacation-circular.pdf">Circular: winter vacation from 24 December</a>
      <a href="/news/class-12-practical-exam-schedule">Class 12 practical exam schedule released</a>
      <a href="https://other-site.com/notice-1">Notice from another site about exams</a>
      <a href="/x">MIT News | Massachusetts Institute of Technology</a>`;
    const items = noticeLinks(html, base);
    expect(items.map((i) => i.title)).toEqual(["Circular: winter vacation from 24 December", "Class 12 practical exam schedule released"]);
  });
});
