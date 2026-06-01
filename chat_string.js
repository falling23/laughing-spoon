// written by KKosty4ka
// slightly modified by me because someone did @everyone and i had to fix it

const markdownEscape = require("markdown-escape");

function chatType(registered, nickname, realUsername)
{
    var nickMatches = (nickname + "").toUpperCase() === (realUsername + "").toUpperCase();
    var hasSpecialChars = false;

    if (realUsername === "[ Server ]") return "user";

    if (nickname)
    {
        for (var i = 0; i < nickname.length; i++)
        {
            if (nickname.charCodeAt(i) > 0xff)
            {
                hasSpecialChars = true;
                break;
            }
        }
    }

    if (registered && (nickMatches || !nickname))
    {
        if (hasSpecialChars) return "user_nick";
        else return "user";
    }

    if (registered && !nickMatches) return "user_nick";
    if (!registered && !nickname) return "anon";
    if (!registered && nickname) return "anon_nick";

    return type;
}

function escape(str)
{
    return markdownEscape(str.replaceAll("@everyone","@\u200beveryone").replaceAll("@here","@\u200bhere").replaceAll("@", "\\@"), [
        "angle brackets"
    ]);
}

function parseHTML(string) {
    var array = [...string];
    var tagCount = 0;
    var parsed = "";
    for (let char of array) {
        if (char === "<") tagCount++;
        if (tagCount === 0) parsed += char;
        if (char === ">") tagCount--;
        if (tagCount < 0) tagCount = Math.max(0, tagCount);
    }
    return parsed;
}

function chatString(msg)
{
    var type = chatType(msg.registered, msg.nickname, msg.realUsername);
    var hasRank = msg.rankName !== undefined;

    var greentextPart = "";
    if (msg.message[0] === ">" && !":;_-".includes(msg.message[1])) greentextPart = "> ";

    msg.nickname = escape(msg.nickname);
    msg.realUsername = escape(msg.realUsername);
    msg.message = escape(msg.message);
    if (hasRank) msg.rankName = escape(parseHTML(msg.rankName));

    var rankPart = "";
    if (hasRank) rankPart = `**(${msg.rankName})** `;
    else if (msg.op) rankPart = "**(OP)** ";
    else if (msg.admin) rankPart = "**(A)** ";
    else if (msg.staff) rankPart = "**(M)** ";

    var namePart;
    if (type === "user") namePart = `**${msg.realUsername}**`;
    else if (type === "user_nick") namePart = `${msg.nickname}`;
    else if (type === "anon") namePart = `[${msg.id}]`;
    else if (type === "anon_nick") namePart = `[*${msg.id}] ${msg.nickname}`;

    return greentextPart + rankPart + "__" + namePart + ":__ " + msg.message;
}

module.exports = chatString;
