import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import axios from "axios";

const app = express();
app.use(cors());
app.use(express.json());

const SLACK_API_BASE = "https://slack.com/api";
const USERS_CACHE_TTL_MS = 5 * 60 * 1000;
let usersCache = { byId: {}, expiresAt: 0 };

function getSlackToken() {
  return process.env.SLACK_BOT_TOKEN || process.env.SLACK_USER_TOKEN;
}

function getSlackHeaders() {
  const token = getSlackToken();
  if (!token) return null;
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json; charset=utf-8",
  };
}

function requireSlackToken(req, res, next) {
  if (getSlackToken()) {
    next();
    return;
  }
  res.status(400).json({
    error: "Slack token missing",
    setupHint:
      "Set SLACK_BOT_TOKEN (or SLACK_USER_TOKEN) and restart Express. Example: SLACK_BOT_TOKEN=xoxb-... touch /tmp/restart-express",
  });
}

async function slackGet(endpoint, params = {}) {
  const headers = getSlackHeaders();
  const response = await axios.get(`${SLACK_API_BASE}${endpoint}`, { headers, params });
  if (!response.data?.ok) {
    const code = response.data?.error || "slack_api_error";
    throw new Error(`Slack API error (${endpoint}): ${code}`);
  }
  return response.data;
}

async function slackPost(endpoint, payload = {}) {
  const headers = getSlackHeaders();
  const response = await axios.post(`${SLACK_API_BASE}${endpoint}`, payload, { headers });
  if (!response.data?.ok) {
    const code = response.data?.error || "slack_api_error";
    throw new Error(`Slack API error (${endpoint}): ${code}`);
  }
  return response.data;
}

function formatConversation(item, usersById) {
  if (item.is_im) {
    const dmUser = usersById[item.user];
    return {
      id: item.id,
      name: dmUser?.name || dmUser?.real_name || "Direct message",
      topic: dmUser?.title || "Direct message",
      unread: item.unread_count_display || 0,
      members: 2,
      kind: "dms",
    };
  }

  if (item.is_mpim) {
    return {
      id: item.id,
      name: item.name || "Group DM",
      topic: item.purpose?.value || "Group direct message",
      unread: item.unread_count_display || 0,
      members: item.num_members || 0,
      kind: "dms",
    };
  }

  return {
    id: item.id,
    name: item.name || "channel",
    topic: item.topic?.value || "No topic set",
    unread: item.unread_count_display || 0,
    members: item.num_members || 0,
    kind: "channels",
  };
}

function formatMessages(messages, usersById, currentUserId) {
  return messages
    .filter((msg) => !msg.hidden && !!(msg.text || msg.bot_profile?.name))
    .reverse()
    .map((msg) => {
      const user = usersById[msg.user];
      const sender = user?.name || user?.real_name || msg.bot_profile?.name || "Slack user";
      const ts = msg.ts ? new Date(Number(msg.ts.split(".")[0]) * 1000) : new Date();
      return {
        id: msg.client_msg_id || msg.ts,
        user: sender,
        text: msg.text || "(non-text message)",
        time: ts.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        isSelf: !!currentUserId && msg.user === currentUserId,
      };
    });
}

async function getUsersById() {
  const now = Date.now();
  if (usersCache.expiresAt > now) {
    return usersCache.byId;
  }
  const usersData = await slackGet("/users.list", { limit: 1000 });
  const byId = {};
  for (const member of usersData.members || []) {
    byId[member.id] = {
      name: member.profile?.display_name || member.name,
      real_name: member.real_name,
      title: member.profile?.title,
    };
  }
  usersCache = { byId, expiresAt: now + USERS_CACHE_TTL_MS };
  return byId;
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/slack/bootstrap", requireSlackToken, async (req, res) => {
  try {
    const usersById = await getUsersById();
    const auth = await slackGet("/auth.test");
    const conversationData = await slackGet("/conversations.list", {
      types: "public_channel,private_channel,im,mpim",
      limit: 500,
      exclude_archived: true,
    });

    const conversations = (conversationData.channels || []).map((item) =>
      formatConversation(item, usersById)
    );

    res.json({
      teamName: auth.team || "Slack Workspace",
      currentUserId: auth.user_id,
      channels: conversations.filter((c) => c.kind === "channels"),
      dms: conversations.filter((c) => c.kind === "dms"),
    });
  } catch (error) {
    console.error("Slack bootstrap error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/slack/messages/:conversationId", requireSlackToken, async (req, res) => {
  try {
    const usersById = await getUsersById();
    const auth = await slackGet("/auth.test");
    const history = await slackGet("/conversations.history", {
      channel: req.params.conversationId,
      limit: 80,
      inclusive: true,
    });
    res.json({ messages: formatMessages(history.messages || [], usersById, auth.user_id) });
  } catch (error) {
    console.error("Slack history error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/slack/messages", requireSlackToken, async (req, res) => {
  try {
    const { conversationId, text } = req.body || {};
    if (!conversationId || !text?.trim()) {
      res.status(400).json({ error: "conversationId and text are required" });
      return;
    }

    const posted = await slackPost("/chat.postMessage", {
      channel: conversationId,
      text: text.trim(),
    });
    res.json({ ok: true, ts: posted.ts });
  } catch (error) {
    console.error("Slack post error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/__via/telemetry", (req, res) => {
  const logDir = "/var/log/via";
  fs.mkdirSync(logDir, { recursive: true });
  const events = Array.isArray(req.body) ? req.body : [req.body];
  for (const event of events) {
    const line = JSON.stringify(event) + "\n";
    fs.appendFileSync(path.join(logDir, "telemetry.jsonl"), line);
    if (event.type === "error" || (event.type === "console" && event.level === "error")) {
      fs.appendFileSync(path.join(logDir, "errors.jsonl"), line);
    }
  }
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Express listening on :${PORT}`));
