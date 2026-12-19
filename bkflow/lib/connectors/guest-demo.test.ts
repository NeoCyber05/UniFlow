/* eslint-disable @typescript-eslint/no-explicit-any -- Exercise AI tool execute handlers without real accounts. */
import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";

import { createAppTools } from "@/lib/ai/assistant/app-tools";
import { toAppUser } from "@/lib/auth/app-user";
import { runWithAuth } from "@/server/auth";

import { APP_READ_TOOLS, emailFromData, emailsFromData } from "./composio";
import { callGuestDemoTool, GUEST_DEMO_CONNECTED_APPS } from "./guest-demo";

afterEach(() => mock.restoreAll());

test("GUEST_DEMO_CONNECTED_APPS marks 6 showcase apps connected and 4 disconnected", () => {
  assert.equal(GUEST_DEMO_CONNECTED_APPS.gmail, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.slack, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.google_classroom, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.googlecalendar, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.notion, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.googletasks, true);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.outlook, false);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.microsoft_teams, false);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.jira, false);
  assert.equal(GUEST_DEMO_CONNECTED_APPS.trello, false);
});

test("guest demo Gmail and Slack payloads match parsers used by AI assistant", () => {
  const fixedNow = new Date("2026-12-19T06:00:00.000Z");

  const listData = callGuestDemoTool(APP_READ_TOOLS.gmailList, { max_results: 5 }, fixedNow);
  const emails = emailsFromData(listData);
  assert.equal(emails.length, 5);
  assert.ok(emails[0].subject.includes("MVP"));

  const msgData = callGuestDemoTool(APP_READ_TOOLS.gmailMessage, { message_id: emails[0].id }, fixedNow);
  const fullEmail = emailFromData(msgData);
  assert.equal(fullEmail.id, emails[0].id);
  assert.ok(fullEmail.body.length > 20);

  const slack = callGuestDemoTool(APP_READ_TOOLS.slackSearch, { query: "MVP" }, fixedNow) as {
    data: { messages: { matches: { permalink: string; channel: { name: string }; text: string }[] } };
  };
  assert.ok(slack.data.messages.matches.length >= 1);
  assert.ok(slack.data.messages.matches[0].permalink.startsWith("https://"));
  assert.ok(slack.data.messages.matches[0].channel.name.length > 0);
  assert.ok(slack.data.messages.matches[0].text.length > 0);
});

test("guest demo returns non-empty Classroom, Calendar, Notion, and Tasks data and rejects unconnected apps", () => {
  const fixedNow = new Date("2026-12-19T06:00:00.000Z");

  const courses = callGuestDemoTool(APP_READ_TOOLS.classroomCourses, {}, fixedNow) as { courses: unknown[] };
  assert.ok(courses.courses.length >= 3);

  const coursework = callGuestDemoTool(APP_READ_TOOLS.classroomCoursework, { courseId: "cls-it3100" }, fixedNow) as {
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

  assert.throws(() => callGuestDemoTool(APP_READ_TOOLS.outlookList, {}, fixedNow), /chưa được kết nối/);
  assert.throws(() => callGuestDemoTool(APP_READ_TOOLS.jiraSearch, {}, fixedNow), /chưa được kết nối/);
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

    const slack = await tools.searchSlackMessages.execute(
      tools.searchSlackMessages.inputSchema.parse({ query: "MVP" }),
      {},
    );
    assert.equal(slack.ok, true);
    assert.ok(slack.result.includes("MVP"));

    const outlook = await tools.listOutlookEmails.execute(tools.listOutlookEmails.inputSchema.parse({}), {});
    assert.equal(outlook.ok, false);
  });

  assert.equal(fetchMock.mock.callCount(), 0);
});
