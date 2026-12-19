/* eslint-disable @typescript-eslint/no-explicit-any -- Exercise AI tool execute handlers without real accounts. */
import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";

import { createAppTools } from "@/lib/ai/assistant/app-tools";
import { toAppUser } from "@/lib/auth/app-user";
import { runWithAuth } from "@/server/auth";

import { APP_READ_TOOLS, emailFromData, emailsFromData } from "./composio";
import { callGuestDemoTool, GUEST_DEMO_CONNECTED_APPS } from "./guest-demo";

afterEach(() => mock.restoreAll());

test("GUEST_DEMO_CONNECTED_APPS marks 8 showcase apps connected and 2 disconnected", () => {
  assert.equal(GUEST_DEMO_CONNECTED_APPS.gmail, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.outlook, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.slack, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.microsoft_teams, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.google_classroom, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.googlecalendar, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.notion, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.googletasks, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.jira, false);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.trello, false);
});

test("Gmail and Outlook cover all requested subjects and exclude Kimura", () => {
  const fixedNow = new Date("2026-12-19T06:00:00.000Z");

  const gmailList = callGuestDemoTool(APP_READ_TOOLS.gmailList, { max_results: 10 }, fixedNow);
  const emails = emailsFromData(gmailList);
  assert.equal(emails.length, 5);
  const gmailFull = emails.map((mail) =>
    emailFromData(callGuestDemoTool(APP_READ_TOOLS.gmailMessage, { message_id: mail.id }, fixedNow)),
  );
  assert.ok(gmailFull.every((mail) => mail.body.length > 20));

  const outlookList = callGuestDemoTool(APP_READ_TOOLS.outlookList, { top: 10 }, fixedNow) as {
    value: { id: string; subject: string; bodyPreview: string }[];
  };
  assert.equal(outlookList.value.length, 5);
  const outlookFull = outlookList.value.map((mail) =>
    callGuestDemoTool(APP_READ_TOOLS.outlookMessage, { message_id: mail.id }, fixedNow),
  );

  const combined = JSON.stringify({ gmailFull, outlookFull });
  assert.equal(/kimura/i.test(combined), false, "Gmail/Outlook must not mention Kimura");
  for (const subject of [
    "Học máy",
    "Mobile",
    "Lập trình mạng",
    "Công nghệ web",
    "Báo cáo nghiên cứu tốt nghiệp 2",
    "Chương trình dịch",
    "IoT",
  ]) {
    assert.ok(combined.includes(subject), `Missing subject in Gmail/Outlook: ${subject}`);
  }
});

test("Slack includes Japanese courses, Vu Quang Nhat final deadline thread, and Ryo Kimura", () => {
  const fixedNow = new Date("2026-12-19T06:00:00.000Z");
  const slack = callGuestDemoTool(APP_READ_TOOLS.slackSearch, { query: "" }, fixedNow) as {
    data: { messages: { matches: { permalink: string; username: string; channel: { name: string }; text: string }[] } };
  };
  const matches = slack.data.messages.matches;
  assert.ok(matches.length >= 3);

  const finalThread = matches.find((m) => m.username.includes("Vu Quang Nhat"));
  assert.ok(finalThread, "Expected Vu Quang Nhat final submission thread");
  assert.ok(finalThread.text.includes("最終発表提出スレッド"));
  assert.ok(finalThread.text.includes("12月22日"));
  assert.ok(finalThread.text.includes("8:00 AM"));

  const kimuraMsg = matches.find((m) => m.username.includes("Ryo Kimura"));
  assert.ok(kimuraMsg, "Expected Ryo Kimura message on Slack");
});

test("Teams returns assignment submissions for Chương trình dịch, Lập trình mạng, and IoT", () => {
  const fixedNow = new Date("2026-12-19T06:00:00.000Z");
  const teams = callGuestDemoTool(APP_READ_TOOLS.teamsSearch, { query: "assignment" }, fixedNow) as {
    value: { teamName: string; summary: string; body: { content: string } }[];
  };
  const serialized = JSON.stringify(teams.value);
  assert.ok(teams.value.length >= 3);
  for (const subject of ["Chương trình dịch", "Lập trình mạng", "IoT"]) {
    assert.ok(serialized.includes(subject), `Missing Teams assignment for: ${subject}`);
  }
});

test("Classroom, Calendar, Notion, and Tasks return non-empty data and unconnected apps throw", () => {
  const fixedNow = new Date("2026-12-19T06:00:00.000Z");

  const courses = callGuestDemoTool(APP_READ_TOOLS.classroomCourses, {}, fixedNow) as { courses: unknown[] };
  assert.ok(courses.courses.length >= 3);

  const coursework = callGuestDemoTool(APP_READ_TOOLS.classroomCoursework, { courseId: "cls-ml" }, fixedNow) as {
    courseWork: unknown[];
  };
  assert.ok(coursework.courseWork.length >= 1);

  const events = callGuestDemoTool(APP_READ_TOOLS.calendarEvents, {}, fixedNow) as { items: unknown[] };
  assert.ok(events.items.length >= 5);

  const busy = callGuestDemoTool(APP_READ_TOOLS.calendarBusy, {}, fixedNow) as {
    calendars: { primary: { busy: unknown[] } };
  };
  assert.equal(busy.calendars.primary.busy.length, events.items.length);

  const notion = callGuestDemoTool(APP_READ_TOOLS.notionSearch, {}, fixedNow) as { results: unknown[] };
  assert.ok(notion.results.length >= 2);

  const blocks = callGuestDemoTool(APP_READ_TOOLS.notionBlocks, { block_id: "notion-page-2" }, fixedNow) as {
    results: unknown[];
  };
  assert.ok(blocks.results.length >= 3);

  const lists = callGuestDemoTool(APP_READ_TOOLS.taskLists, {}, fixedNow) as { items: unknown[] };
  assert.ok(lists.items.length >= 1);

  const tasks = callGuestDemoTool(APP_READ_TOOLS.tasksList, {}, fixedNow) as { items: unknown[] };
  assert.ok(tasks.items.length >= 3);

  assert.throws(() => callGuestDemoTool(APP_READ_TOOLS.jiraSearch, {}, fixedNow), /chưa được kết nối/);
  assert.throws(() => callGuestDemoTool(APP_READ_TOOLS.trelloBoards, {}, fixedNow), /chưa được kết nối/);
});

test("createAppTools uses guest demo data without network calls when auth user is anonymous", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => {
    throw new Error("network must not be called for anonymous guest demo tools");
  });
  const guestUser = toAppUser({ sub: "anon-user", is_anonymous: true });
  const tools = createAppTools("anon-user") as any;

  await runWithAuth({ userId: "anon-user", user: guestUser }, async () => {
    const gmail = await tools.listRecentEmails.execute(tools.listRecentEmails.inputSchema.parse({}), {});
    assert.equal(gmail.ok, true);
    assert.ok(gmail.emails.length >= 3);

    const outlook = await tools.listOutlookEmails.execute(tools.listOutlookEmails.inputSchema.parse({}), {});
    assert.equal(outlook.ok, true);
    assert.ok(outlook.result.includes("Lập trình mạng"));

    const slack = await tools.searchSlackMessages.execute(
      tools.searchSlackMessages.inputSchema.parse({ query: "12月22日" }),
      {},
    );
    assert.equal(slack.ok, true);
    assert.ok(slack.result.includes("Vu Quang Nhat"));

    const teams = await tools.searchTeamsMessages.execute(
      tools.searchTeamsMessages.inputSchema.parse({ query: "IoT" }),
      {},
    );
    assert.equal(teams.ok, true);
    assert.ok(teams.result.includes("IoT"));

    const jira = await tools.searchJiraIssues.execute(tools.searchJiraIssues.inputSchema.parse({}), {});
    assert.equal(jira.ok, false);
  });

  assert.equal(fetchMock.mock.callCount(), 0);
});
