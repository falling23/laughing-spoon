# laughing-spoon
owot goatway thing that i dont wanna host anymore

I think this is violating Discord TOS? But I'm not 100% sure. My IP address has gotten rate limited a few times from this. And also privacy concerns and stuff. Run at your own risk I guess.

To use this, you need to create a bot using Discord's developer portal, a Discord server, and a OWOT account.

When you run it for the first time, it will create a config.json, and ask you to fill it in. So do that or else there might be some weird errors.

Oh also you can create a file called `blacklist.json` in the same directory and use it to stop messages from specific OWOT users from going to Discord.
Like this:
```json
[
  {"name": "someone"},
  {"name": "somebodyelse"},
]
```
This bot creates two Websockets, one that watches chat, and one that watches the propUpdate to see if front page chat is disabled or enabled and it automatically locks or unlocks the Discord channel. So you probably gotta give your bot the permission to do that.

And I probably will not update this anymore.
