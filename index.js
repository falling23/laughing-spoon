const WebSocket = require("ws");
const https = require('https');
const fs = require("fs");
const chatString = require("./chat_string.js");
var frontPageChatOn = false;
var currentWorld = "/falling23";
if (!fs.existsSync(__dirname + "/config.json")) {
  let config = {
    pageWebhookUrl: "",
    globalWebhookUrl: "",
    pageChannelId: "",
    globalChannelId: "",
    owotToken: "",
    discordToken: "",
    guildId: "",
    discordUserIdsThatCanUseOwotCommands: [],
  };
  fs.writeFileSync(__dirname+"/config.json", JSON.stringify(config, null, 2));
  console.log("config.json has been created");
  console.log("Please set values for pageWebhookUrl, globalWebhookUrl, pageChannelId, globalChannelId, owotToken and discordToken and run again.");
  console.log("Exiting now...");
  process.exit();
}
var config = require(__dirname+"/config.json");
const owotToken = config.owotToken;

process.on("uncaughtException", function (err) {
  console.log("Caught exception: ", err);
});
var webhooks = {
  page: config.pageWebhookUrl,
  global: config.globalWebhookUrl,
};
var owotToDiscordEmotes = {
  ':403:': '<:403:1210422293730295889>',
  ':OHHELLNO:': '<:OHHELLNO:1210422401095958588>',
  ':aaaHD:': '<:aaaHD:1210422442368176220>',
  ':aha:': '<:aha:1210422500283129918>',
  ':areyoukidding:': '<:areyoukidding:1210422533820653598>',
  ':awesome:': '<:awesome:1210422583741128734>',
  ':awesome2:': '<:awesome2:1210422638640631828>',
  ':bad:': '<:bad:1210422686703034390>',
  ':beepboop:': '<:beepboop:1210422723042611290>',
  ':bootiful:': '<:bootiful:1210422752561864765>',
  ':bruh:': '<:bruh:1210422791187202108>',
  ':catthinkaaa:': '<:catthinkaaa:1210422928630485002>',
  ':chaos:': '<:chaos:1210422977955500092>',
  ':ded:': '<:ded:1210423025422569493>',
  ':derp:': '<:derp:1210423059383844945>',
  ':dislike:': '<:dislike:1210423091902021664>',
  ':durr:': '<:durr:1210423122814308392>',
  ':erhb:': '<:erhb:1210423185921679361>',
  ':failwhale:': '<:failwhale:1210423219576643614>',
  ':fpthinkaaa:': '<:fpthinkaaa:1210423267190374470>',
  ':huh:': '<:huh:1210423310316343398>',
  ':karp:': '<:karp:1210423349424037888>',
  ':lenny:': '<:lenny:1210423541640724520>',
  ':like:': '<:like:1210423582182871111>',
  ':lol:': '<:lol:1210423635094020146>',
  ':mad:': '<:mad:1210423667381764237>',
  ':meh:': '<:meh:1210423701703757864>',
  ':mmm:': '<:mmm:1210423757743857694>',
  ':neat:': '<:neat:1210423828233060412>',
  ':no:': '<:no:1210423860634189854>',
  ':notcool:': '<:notcool:1210423910563184640>',
  ':oOoo:': '<:oOoo:1210424048069120031>',
  ':ohno:': '<:ohno:1210424091836944384>',
  ':okthen:': '<:okthen:1210424120442097744>',
  ':omg:': '<:omg:1210424149076475914>',
  ':ouch:': '<:ouch:1210424187483594793>',
  ':sad:': '<:sad:1210424218207002655>',
  ':sadsmug:': '<:sadsmug:1210424256404398140>',
  ':scruffy:': '<:scruffy:1210424293180051468>',
  ':smug:': '<:smug:1210424407902650378>',
  ':stahp:': '<:stahp:1210424438122741761>',
  ':teef:': '<:teef:1210424462416158740>',
  ':thinq:': '<:thinq:1210424563205144616>',
  ':thunk:': '<:thunk:1210424591994982420>',
  ':tri:': '<:tri:1210424634709778442>',
  ':troll1:': '<:troll1:1210424683212709888>',
  ':void:': '<:void:1210424715680809021>',
  ':what:': '<:what:1210424767912480838>',
  ':yeesh:': '<:yeesh:1210446913237946409>',
  ':zzz:': '<:zzz:1210424865895481364>'
};
if (!fs.existsSync(__dirname + "/blacklist.json")) {
  fs.writeFileSync(__dirname + "/blacklist.json", "[]");
}
var blacklist = JSON.parse(fs.readFileSync(__dirname + "/blacklist.json"));
setInterval(function() {
  blacklist = JSON.parse(fs.readFileSync(__dirname + "/blacklist.json")); 
}, 60*1000);
function isInBlacklist(realUsername) {
  return blacklist.some(obj => obj.name == realUsername);
}
const httpsAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 100
});
function sendToWebhook(msg, page) {
  fetch(webhooks[page], {
    body: JSON.stringify({
      content: msg,
    }),
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    agent: httpsAgent,
  });
}

function ReconnectingWebSocket(url, opts) {
  this.binaryType = "blob";
  this.onopen = null;
  this.onclose = null;
  this.onmessage = null;
  this.onerror = null;
  this.reconnectTimeout = 1000;
  this.url = url;
  var self = this;
  function connect() {
    self.socket = new WebSocket(self.url, opts);
    var closed = false;
    self.socket.on("close", function (r) {
      if (self.onclose) self.onclose(r);
      if (closed) return;
      closed = true;
      setTimeout(connect, self.reconnectTimeout);
    });
    self.socket.on("open", function (e) {
      self.socket.binaryType = self.binaryType;
      closed = false;
      if (self.onopen) self.onopen(e);
    });
    self.socket.on("message", function (m) {
      if (self.onmessage) self.onmessage(m);
    });
    self.socket.on("error", function (m) {
      if (self.onerror) self.onerror(m);
      if (closed) return;
      closed = true;
      setTimeout(connect, self.reconnectTimeout);
    });
  }
  connect();
  this.send = function (data) {
    this.socket.send(data);
  };
  this.close = function () {
    closed = true;
    this.socket.close();
  };
  this.refresh = function () {
    this.socket.close();
  };
  return this;
}

function onclose(e) {
  console.log("disconnected: " + e);
}

function onopen(e) {
  console.log("connected");
}

function onmessage(e) {
  var data = JSON.parse(e);
  wsfuncs[data.kind] && wsfuncs[data.kind](data);
}

var wsfuncs = {
  channel: function (e) {
    userid = e.id;
    console.log(`my id is ${e.id}.`);
  },
  chat: function (e) {
    if (e.privateMessage || e.id == userid || !e.id || (!frontPageChatOn && e.location != "global")) return;
    if (isInBlacklist(e.realUsername)) return;
    sendChatToWebhook(e);
  },
};

function transmit(data) {
  data = JSON.stringify(data);
  try {
    ws.send(data);
  } catch (e) {
    console.warn("Transmission error");
  }
}

function sendmessage(message, location, nickname, color, customMeta) {
  transmit({
    kind: "chat",
    nickname: nickname,
    message: message.slice(0, 400),
    location: location,
    color: color,
    customMeta: customMeta
  });
}

var quack = "quack";

function setFrontPageEnabled(enabled) {
  console.log(`setting front page chat to ${enabled}`);
  frontPageChatOn = enabled;
  if (frontPageChatOn) {
    changeWorld("");
    updateFrontPageChannelPerms();
  } else {
    changeWorld("/falling23");
    updateFrontPageChannelPerms();
  }
}

async function updateFrontPageChannelPerms() {
  if (!client.isReady()) {
    console.log("client not ready to update perms yet");
    client.once("ready", updateFrontPageChannelPerms);
    return;
  }
  console.log("setting front page channel send msg perm", frontPageChatOn);
  await client.channels.cache.get(config.pageChannelId).permissionOverwrites.edit(
    client.guilds.cache.get(config.guildId).roles.everyone.id,
    {
      SendMessages: frontPageChatOn
    }
  );
}

function changeWorld(world) {
  currentWorld = world;
  console.log(`changing world to ${world}`);
  ws.url = `wss://ourworldoftext.com${currentWorld}/ws/?hide=1`;
  ws.socket.close();
}

var ws = new ReconnectingWebSocket(`wss://ourworldoftext.com${currentWorld}/ws/?hide=1`, {
  headers: {
    Cookie: `token=${owotToken}`,
  },
});
ws.onopen = onopen;
ws.onclose = onclose;
ws.onmessage = onmessage;
ws.onerror = (err) => console.log("socket error: " + err);

var watcherWs = new ReconnectingWebSocket(`wss://ourworldoftext.com/ws/?hide=1`);
watcherWs.onopen = function () {
  console.log("front page chat watcher ws connected");
  watcherWs.send(JSON.stringify({ kind: "config", updates: "false" }));
  watcherWs.send(JSON.stringify({ kind: "chat", message: "/block *" }));
};
watcherWs.onclose = function () {
  console.log("watcher ws disconnected");
};
watcherWs.onmessage = function (e) {
  var data = JSON.parse(e);
  if (data.kind == "channel") {
    let frontPageChatNow;
    console.log(`watcher ws has id ${data.id}`);
    frontPageChatNow = data.id == -1 ? false : true;
    if (frontPageChatOn != frontPageChatNow) setFrontPageEnabled(frontPageChatNow);
  }
  if (data.kind == "propUpdate") {
    let frontPageChatNow;
    console.log(`propUpdate: ${JSON.stringify(data.props)}`);
    let props = data.props;
    let chatProp = props.filter(x => x.type == "chat")[0];
    if (!chatProp) return;
    frontPageChatNow = chatProp.value == 0 ? true : false;
    if (frontPageChatOn != frontPageChatNow) setFrontPageEnabled(frontPageChatNow);
  }
}

var sendChatToWebhook = (e) => {
  e.message = e.message
    .replace(/(:[a-zA-Z0-9_-]+:)/g, (match, p1) => {
      const replacement = owotToDiscordEmotes[p1];
      return replacement ? replacement : match;
    })

  sendToWebhook(chatString(e), e.location);
};

const Discord = require("discord.js");
const { GatewayIntentBits, MessageFlags } = Discord;
const client = new Discord.Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const channels = { };
channels[config.pageChannelId] = "page";
channels[config.globalChannelId] = "global";

client.on("ready", (e) => console.log("discord bot: ready"));

client.on("messageCreate", (e) => {
  if (e.webhookId || (e.content.trim().startsWith("/") && !config.discordUserIdsThatCanUseOwotCommands.includes(e.author.id))) return;
  const location = channels[e.channelId];
  if (!location || (!frontPageChatOn && location == "page")) return;
  var name = e.author.username;
  sendmessage(e.content.trim().replace(/<:[a-zA-Z0-9_]+:\d+>/g, (match) => ":" + match.split(':')[1] + ":"), location, `${e.member.displayName}`, "#5865F2", {discordUserId: e.author.id, discordUsername: e.author.username});
});
setInterval(transmit, 10000, {kind: "ping"});
client.login(config.discordToken);
