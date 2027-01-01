// The words on each answer page. Every claim about another product links to that product's own page. Recheck them when you change a date in build.mjs.
const claudeFiles = `<a href="https://support.claude.com/en/articles/8241126-upload-files-to-claude">Claude’s upload list</a>`;
const openaiVideo = `<a href="https://help.openai.com/en/articles/20001708-analyze-uploaded-videos-with-video-understanding">OpenAI’s video page</a>`;
const sees = `<figure class="wide"><img src="/what-claude-sees.jpg" width="1200" height="712" alt="Twelve frames from a 7-second clip, each stamped with its time: a reel climbs out of a phone, Murph the crossing guard stops traffic, the reel crosses and lands on a laptop."><figcaption>What the AI really gets: a 7-second clip of ours as 12 pictures, each stamped with its time. Murph also adds closer-spaced frames through the busiest part.</figcaption></figure>`;
const motion = `<figure class="wide"><img src="/motion-frames.jpg" width="1100" height="980" loading="lazy" alt="Eighteen frames, 0.12 seconds apart, of a soft pink ball squeezing through yellow rings on a blue background."><figcaption>One of our own clips, one frame about every 0.12 seconds. At this spacing the squash, the speed and the rhythm are all readable.</figcaption></figure>`;

export const ORDER = ["guides", "can-claude-watch-instagram-reels", "send-reels-to-claude", "can-chatgpt-watch-instagram-reels", "can-codex-watch-videos", "can-claude-watch-tiktok", "can-claude-watch-videos", "claude-code-watch-video-skill", "copy-an-animation-from-a-video", "what-is-murph"];

export const pages = {
  "guides": {
    title: "Guides: getting reels and videos into Claude and Codex | Murph",
    h1: "Get reels into your AI",
    desc: "Plain answers on what Claude, Claude Code, ChatGPT and Codex can see in a reel, TikTok or video, and how to send them one.",
    answer: "Most AI apps can’t watch a reel from a link. These guides say what each one can do today, and the quickest way around it.",
    body: "",
  },

  "can-claude-watch-instagram-reels": {
    title: "Can Claude watch Instagram reels? What works in 2027",
    h1: "Can Claude watch Instagram reels?",
    desc: "Not from a link by itself. Claude can look at frames from a reel, though, and Claude Code can fetch them for you. Here is what we tested.",
    image: "what-claude-sees.jpg",
    answer: "Not by itself. A reel link gives Claude the caption at best, not the video, and Claude’s chat app doesn’t list video as a file you can upload. But Claude reads pictures well, so a tool that turns the reel into time-stamped frames lets Claude Code see it.",
    body: `
<h2>What happens when you paste a reel link</h2>
<p>We opened a public reel’s address the way a simple program does, with no browser and no login. We got back the caption, the account name, and the like and comment counts. There was no video in the page at all.</p>
<p>So if Claude describes a reel from a link alone, check whether it’s describing the caption. Ask it what happens three seconds in.</p>
<h2>Three ways that do work</h2>
<ol>
<li><b>Screenshots.</b> Take a few and upload them. Fine for a layout or an outfit, poor for movement.</li>
<li><b>A screen recording.</b> Record the reel, get it onto your computer, and ask Claude Code to pull frames out of the file. It needs a video tool such as ffmpeg.</li>
<li><b>Murph.</b> Share the reel to <a href="https://ig.me/m/sendtomurph">@sendtomurph</a> in a DM. When you ask, Claude Code opens it on your Mac as frames. In our tests, the pictures were ready 3 to 7 seconds after asking.</li>
</ol>
${sees}
{{setup}}
<h2>What Claude still misses</h2>
<ul>
<li><b>Sound.</b> Murph doesn’t listen to the music or the voice. If the words matter, captions burned into the video are readable in the frames.</li>
<li><b>Exact timing.</b> Frames are samples. “About half a second” is honest; “0.52 seconds” isn’t.</li>
<li><b>Private reels.</b> A link to a private account won’t open. Screen-record it and drag the file in.</li>
</ul>`,
    faq: [
      ["Can Claude open Instagram links?", "It may be able to read the page’s text, such as the caption. In our test the page didn’t contain the video, so there was nothing to watch."],
      ["Does this work in the Claude app on my phone?", "You send the reel from your phone, but Claude Code on a Mac is what looks at it. Murph doesn’t work inside Claude’s chat app."],
      ["Is it free?", "Murph is free and open source. You need your own Claude Code or Codex."],
    ],
    more: ["send-reels-to-claude", "can-claude-watch-tiktok", "claude-code-watch-video-skill"],
  },

  "send-reels-to-claude": {
    title: "How to send reels to Claude from your phone",
    h1: "How to send reels to Claude",
    desc: "Share a reel from Instagram on your phone and have Claude Code open it on your Mac. One line to set up, then it’s a normal DM.",
    answer: "Tell Claude Code on your Mac to “Install Murph from sendtomurph.com”, and DM the code it gives you to @sendtomurph on Instagram. From then on, tap Share on any reel, pick Murph, and ask Claude about “the reel I just sent.”",
    body: `
{{setup}}
<h2>Step by step</h2>
<ol>
<li><b>Paste the line into Claude Code.</b> It reads our page, downloads Murph and runs the installer. You’ll be asked to approve at least one step.</li>
<li><b>DM the code to Murph.</b> Setup prints a code. Sending it once tells Murph which Mac is yours.</li>
<li><b>Share a reel.</b> In Instagram, tap Share and pick Murph, like sending it to a friend. A heart means it arrived.</li>
<li><b>Ask for what you want.</b> Back on your Mac, say it in your own words.</li>
</ol>
<p class="say">Make the hero on my site move like the reel I just sent.</p>
<p class="say">Use the colors and the lighting from that reel.</p>
<p class="say">What’s the trick in this one? Could we build it?</p>
<h2>You don’t have to be at your computer</h2>
<p>A reel waits for up to a day. Send three on the bus and open them when you sit down. Claude starts with the newest and tells you if more are waiting.</p>
<h2>Without a DM</h2>
<p>Once Murph is set up you can also paste a reel link into Claude Code, or drag in a video file. That’s the way to go for private posts: screen-record, AirDrop to your Mac, and drag it in.</p>
<h2>What gets sent where</h2>
<p>The reel’s link and caption wait in our mailbox, locked, until your Mac picks them up, for a day at most. Your Mac then fetches the video and makes the frames. Claude Code sends the frames it opens to Anthropic, as it does with any picture. Send Murph STOP to undo it. <a href="/privacy">Here’s what it keeps</a>.</p>`,
    faq: [
      ["Can I send reels to Claude from an Android phone?", "The sending part is just an Instagram DM, so your phone shouldn’t matter. We’ve only tried it from an iPhone. The computer has to be a Mac with macOS 13 or newer."],
      ["Can I send a TikTok or a YouTube Short?", "Yes. Copy its link and DM that to Murph."],
      ["Do I need to give Murph my Instagram password?", "No. You never log in anywhere. You send a normal DM."],
    ],
    more: ["can-claude-watch-instagram-reels", "copy-an-animation-from-a-video", "what-is-murph"],
  },

  "can-chatgpt-watch-instagram-reels": {
    title: "Can ChatGPT watch Instagram reels? How to send one",
    h1: "Can ChatGPT watch Instagram reels?",
    desc: "OpenAI says ChatGPT Work and Codex can look at a video file you upload on paid plans. A reel link isn’t a file. Here’s how to bridge that.",
    answer: "Not from a link, as far as OpenAI’s help pages say. They describe video you attach as a file: MP4 or WebM, up to 512 MB, in ChatGPT Work and Codex on Plus, Pro, Business and Enterprise plans. So you need the reel as a file first, or a tool that fetches it for you.",
    body: `
<h2>What OpenAI supports</h2>
<p>${openaiVideo} says you attach a clip and ask what happens in it. It can look at frames you point to, and hear the sound in some setups. It also warns that it may inspect only parts of a recording, and can miss brief events, fast motion and small text.</p>
<h2>Option 1: upload the file</h2>
<ol>
<li>Screen-record the reel on your phone.</li>
<li>Make sure it’s an MP4 or WebM. iPhone recordings are often MOV, so you may need to convert it.</li>
<li>Attach it in ChatGPT Work or Codex and ask about a short time range.</li>
</ol>
<p>This is the better choice when you care about what’s being said.</p>
<h2>Option 2: DM it, if you use Codex on a Mac</h2>
<p>Murph skips the recording. Share the reel to <a href="https://ig.me/m/sendtomurph">@sendtomurph</a> and ask Codex about it. Codex gets frames stamped with their time, packed closer together where the most is moving. It doesn’t hear the sound.</p>
{{setup}}
<p><b>Murph doesn’t work in the ChatGPT chat app.</b> It needs an agent that can run a program on your Mac, which means Codex or Claude Code.</p>
${sees}`,
    faq: [
      ["Can I paste an Instagram link into ChatGPT?", "You can, but OpenAI’s help pages only describe video analysis for files you attach. Expect the caption at best, and check that it isn’t guessing from it."],
      ["Is video free in ChatGPT?", "OpenAI lists Video Understanding for Plus, Pro, Business and Enterprise plans."],
      ["Why use Murph if Codex can take video files?", "To skip recording, moving and attaching. You share the reel like you would to a friend, and it’s there when you ask."],
    ],
    more: ["can-codex-watch-videos", "send-reels-to-claude", "copy-an-animation-from-a-video"],
  },

  "can-codex-watch-videos": {
    title: "Can Codex watch videos? Files, links and reels",
    h1: "Can Codex watch videos?",
    desc: "Yes, if you attach an MP4 or WebM and your plan and model support it. For links to reels, TikToks and YouTube, Codex needs a skill.",
    answer: "Yes, with limits. OpenAI says Codex can analyze an MP4 or WebM you attach, up to 512 MB, using GPT-6.3 Astra on Plus, Pro, Business and Enterprise plans. For a link to a reel, TikTok or YouTube video, you need a skill that fetches the video first.",
    body: `
<h2>Attaching a file</h2>
<p>This is best for your own screen recordings, such as a bug you want fixed. ${openaiVideo} suggests asking about a short time range, and says to check details against the original because it can miss fast motion and small text.</p>
<h2>Giving Codex a link</h2>
<p>Skills are small add-ons that teach Codex a new job. A video skill downloads the clip, cuts it into frames, and hands those to Codex as pictures. That also means it doesn’t depend on which model you picked, as long as it can see images.</p>
<p>Murph is the one we make. It’s built for short clips you find while scrolling: you DM the reel, and Codex opens it when you ask. We also <a href="/claude-code-watch-video-skill">compare it with other video skills</a>.</p>
{{setup}}
<h2>A real test</h2>
<p>We gave Codex a small game and said “make the jump in jump.js feel like this reel.” It counted 3 flips and about 2.6 seconds of air, wrote the code, and finished in 46 seconds. We ran it twice and it worked both times. That’s one clip and one game, so treat it as an example, not a score.</p>
<h2>Why Codex asks for approval</h2>
<p>Codex runs commands in a sandbox with no internet. Fetching a reel needs the internet, so it asks you first. That’s expected.</p>`,
    faq: [
      ["Can Codex watch YouTube videos?", "Not from the link alone. With Murph you can DM or paste a YouTube link. A 94-second Short took about 7 seconds to open in our test. Murph is made for short clips, so use a transcript tool for long ones."],
      ["Can Codex hear the sound?", "OpenAI says sound in an attached video depends on the model and app. Murph doesn’t pass on sound."],
    ],
    more: ["claude-code-watch-video-skill", "can-chatgpt-watch-instagram-reels", "copy-an-animation-from-a-video"],
  },

  "can-claude-watch-tiktok": {
    title: "Can Claude watch TikTok videos? How to send one",
    h1: "Can Claude watch TikTok videos?",
    desc: "Claude can’t play a TikTok. It can look at frames from one. Here’s how to get a TikTok into Claude Code from your phone.",
    answer: "Claude can’t play a TikTok, and its chat app doesn’t list video as an upload type. It can look at still frames from one. With Claude Code on a Mac, a skill can fetch the TikTok from its link and turn it into frames in a few seconds.",
    body: `
<h2>From your phone</h2>
<ol>
<li>In TikTok, tap Share, then Copy link.</li>
<li>Paste the link in an Instagram DM to <a href="https://ig.me/m/sendtomurph">@sendtomurph</a>.</li>
<li>On your Mac, tell Claude Code what you want from it.</li>
</ol>
<p>Yes, it’s a TikTok going through an Instagram DM. TikTok has no way to DM Murph directly.</p>
<h2>From your computer</h2>
<p>Skip the DM and paste the TikTok link into Claude Code. In our test the pictures were ready about 3 seconds after asking.</p>
{{setup}}
<h2>Good things to ask</h2>
<p class="say">Break down this edit: every cut, with times.</p>
<p class="say">Build the app this person is showing.</p>
<p class="say">Write out the steps shown on screen.</p>
<h2>Where it falls short</h2>
<p>Claude sees frames and doesn’t hear the sound, so a talking video without captions on screen won’t give it much. Private videos won’t open from a link. TikTok can also change its site, which can break fetching until Murph is updated.</p>`,
    faq: [
      ["Can Claude summarize a TikTok?", "It can summarize what’s visible, including any captions burned into the video. If everything is in the voice, get a transcript first."],
      ["Does it need my TikTok login?", "No. Murph uses no login and no cookies, which is also why private videos don’t open."],
    ],
    more: ["can-claude-watch-instagram-reels", "can-claude-watch-videos", "send-reels-to-claude"],
  },

  "can-claude-watch-videos": {
    title: "Can Claude watch videos? How to show it one",
    h1: "Can Claude watch videos?",
    desc: "Claude takes images and documents, not video. Show it frames and a transcript instead. Here’s which way to go for each kind of video.",
    image: "what-claude-sees.jpg",
    answer: "Not directly. Anthropic’s upload list for Claude has documents and images (JPEG, PNG, GIF and WebP) and no video format. The way around it is to give Claude frames from the video, a transcript of it, or both. Claude Code can do that for you with a skill.",
    body: `
<p>You can check the current list yourself: ${claudeFiles}.</p>
<h2>Pick the way that fits your video</h2>
<div class="scroll stack"><table>
<thead><tr><th>Your video</th><th>What Claude needs</th><th>Easiest way</th></tr></thead>
<tbody>
<tr><th>A talk, lesson or podcast</th><td data-l="What Claude needs">The words</td><td data-l="Easiest way">Paste the transcript into any Claude app</td></tr>
<tr><th>A reel, TikTok or Short</th><td data-l="What Claude needs">The movement and look</td><td data-l="Easiest way"><a href="/send-reels-to-claude">DM it to Murph</a>, then ask Claude Code</td></tr>
<tr><th>A screen recording of a bug</th><td data-l="What Claude needs">Frames around the problem</td><td data-l="Easiest way">Two or three screenshots, or a video skill in Claude Code</td></tr>
<tr><th>A long YouTube video</th><td data-l="What Claude needs">Words, plus a few frames</td><td data-l="Easiest way">A <a href="/claude-code-watch-video-skill">video skill with transcripts</a></td></tr>
</tbody></table></div>
<h2>What “watching” means here</h2>
<p>Claude looks at stills in order and works out what happened between them. More frames where things move fast makes that better. It’s how it can count bounces or describe a camera move without playing anything.</p>
${sees}
{{setup}}`,
    faq: [
      ["Can I upload an MP4 to Claude?", "MP4 isn’t on Anthropic’s list of supported files for Claude. In Claude Code you can point to a video file on your computer, and it can pull frames from it if a tool such as ffmpeg or a video skill is installed."],
      ["Can Claude watch YouTube videos?", "Not by playing them. Give it the transcript, or use a Claude Code skill that fetches frames and captions from the link."],
      ["Can Claude hear a video?", "Not from frames. It needs the sound turned into text first."],
    ],
    more: ["claude-code-watch-video-skill", "can-claude-watch-instagram-reels", "can-codex-watch-videos"],
  },

  "claude-code-watch-video-skill": {
    title: "Claude Code watch video skills compared (2027)",
    h1: "Which video skill for Claude Code?",
    desc: "Five free ways to let Claude Code and Codex watch video, compared by what each one is for. Written by the makers of one of them.",
    answer: "For long videos where the words matter, use a skill that makes transcripts, such as claude-video or Claude Watch Video. For reels and short clips you find on your phone, use Murph. All five below are free and work with Claude Code.",
    body: `
<p>We make Murph, so weigh this accordingly. We read each project’s own page and haven’t tested the others side by side.</p>
<div class="scroll stack wide"><table>
<thead><tr><th>Tool</th><th>Best for</th><th>Sound</th><th>How you give it a video</th></tr></thead>
<tbody>
<tr><th><a href="/">Murph</a></th><td data-l="Best for">Reels and short clips you want to build from</td><td data-l="Sound">No</td><td data-l="How you give it a video">Instagram DM, link or file. Mac only</td></tr>
<tr><th><a href="https://github.com/bradautomates/claude-video">claude-video</a></th><td data-l="Best for">Questions about almost any video</td><td data-l="Sound">Yes, captions first, then optional transcription</td><td data-l="How you give it a video">Link or file</td></tr>
<tr><th><a href="https://github.com/clipy-recorder/claude-watch-video">Claude Watch Video</a></th><td data-l="Best for">YouTube, Loom and recordings, with time-stamped answers</td><td data-l="Sound">Yes, files are transcribed on your computer</td><td data-l="How you give it a video">Link or file. Mac, Linux and Windows</td></tr>
<tr><th><a href="https://github.com/oxbshw/watch-skill">Watch Skill</a></th><td data-l="Best for">Searching a set of videos, and checking results</td><td data-l="Sound">Yes</td><td data-l="How you give it a video">Link, file or screen activity</td></tr>
<tr><th><a href="https://github.com/selim163/reel-lens-mcp">reel-lens</a></th><td data-l="Best for">Reels and TikToks where the words matter too</td><td data-l="Sound">Yes, transcribed on your computer</td><td data-l="How you give it a video">Link or file</td></tr>
</tbody></table></div>
<h2>How to choose</h2>
<ul>
<li><b>You need what was said:</b> choose any of the four that handle sound. Murph is the wrong tool.</li>
<li><b>You need how it moves:</b> look for closely spaced frames. Murph adds a strip of them through the busiest part of the clip, and can zoom into any half second.</li>
<li><b>You find videos on your phone:</b> Murph is the only one of these whose page describes sending by DM.</li>
<li><b>You’re on Windows:</b> Murph won’t run. Claude Watch Video has a Windows installer.</li>
</ul>
{{setup}}
<h2>Before you install any skill</h2>
<p>A skill can run programs on your computer, so look at where it comes from. Each of these is open source. You can ask Claude Code to read the installer and tell you what it does before it runs it.</p>`,
    faq: [
      ["Do these work in the Claude chat app?", "Murph doesn’t, and claude-video’s page says it doesn’t work in Claude Chat either. Check each project’s page for the others."],
      ["Can I have more than one?", "Yes. If Claude picks the wrong one, name the one you want."],
    ],
    more: ["can-claude-watch-videos", "can-codex-watch-videos", "what-is-murph"],
  },

  "copy-an-animation-from-a-video": {
    title: "Recreate an animation from a video with AI",
    h1: "Recreate an animation from a video",
    desc: "How to turn a clip you like into working code with Claude Code or Codex: get closely spaced frames, describe the motion, then build and compare.",
    image: "motion-frames.jpg",
    answer: "Give a coding agent closely spaced, time-stamped frames of the movement, not a description of it. Have it write down the timing first, then build, then compare its version with the clip. Claude Code and Codex can both do this from a reel you send them.",
    body: `
${motion}
<h2>1. Get frames that are close together</h2>
<p>One screenshot a second is enough to copy a layout. It’s useless for a bounce that lasts half a second. Aim for about 8 frames a second through the part you care about.</p>
<p>Murph does this by itself: it finds the busiest part of the clip and samples it about every 0.12 seconds.</p>
{{setup}}
<h2>2. Ask for the motion in words first</h2>
<p class="say">Before you write code, tell me what moves, how long each part takes, and where it speeds up or slows down.</p>
<p>From the frames above, a good answer is: a soft ball meets a new ring about every 0.8 seconds, the rings get narrower, it pinches at the waist while the ring passes, and it springs back to round in about a tenth of a second. If that list is wrong, the code will be too, and it’s much quicker to fix here.</p>
<h2>3. Say where it goes</h2>
<p class="say">Make the cards on my pricing page enter like that. Keep my colors.</p>
<p>Name the file or the part of the page. Say what to keep. You usually want the feel of a clip, not a copy of it.</p>
<h2>4. Compare, then adjust one thing</h2>
<p>Play yours next to the original. Then fix one thing at a time: “the landing is too stiff” works better than “make it smoother.” You can also ask it to look again at one moment, such as 1.2 to 1.6 seconds.</p>
<h2>What it’s good and bad at</h2>
<ul>
<li><b>Good:</b> timing, order, squash and stretch, camera moves, scroll effects, game jumps.</li>
<li><b>Harder:</b> realistic water, cloth and smoke, and anything that was filmed and not animated.</li>
<li><b>Be fair:</b> use clips as reference. Copying someone’s finished work and calling it yours isn’t okay, and may not be legal.</li>
</ul>`,
    faq: [
      ["Can AI turn a video into code?", "It can write code that moves like the video. It’s rebuilding what it sees, not extracting the original project, so expect a few rounds."],
      ["Does it work for websites and games?", "Yes, both. We tested it on a bike jump in a small game: Codex counted the flips and matched the time in the air in under a minute."],
    ],
    more: ["send-reels-to-claude", "can-claude-watch-instagram-reels", "can-codex-watch-videos"],
  },

  "what-is-murph": {
    title: "What is Murph? Send Instagram reels to your AI agent",
    h1: "What is Murph?",
    desc: "Murph is a free tool that gets reels from your Instagram DMs to Claude Code or Codex on your Mac. What it does, what it can’t do and what’s been tested.",
    answer: "Murph is a free, open-source tool that lets Claude Code and Codex see Instagram reels. You DM a reel to @sendtomurph, then tell your agent what to make. Your Mac fetches the clip and turns it into time-stamped pictures the AI can read.",
    body: `
{{setup}}
<h2>The facts</h2>
<div class="scroll"><table><tbody>
<tr><th>Price</th><td>Free, under the MIT license</td></tr>
<tr><th>Works with</th><td>Claude Code and Codex</td></tr>
<tr><th>Needs</th><td>A Mac with macOS 13 or newer, and Instagram for DMs</td></tr>
<tr><th>Takes</th><td>Instagram reels and posts, TikTok and YouTube links, and video files</td></tr>
<tr><th>Gives your AI</th><td>Time-stamped frames, closer frames through the busiest part, and the caption</td></tr>
<tr><th>Doesn’t do</th><td>Sound, private posts from a link, Windows, or the Claude and ChatGPT chat apps</td></tr>
<tr><th>Code</th><td><a href="https://github.com/hudsonRmiller/reel-inbox">On GitHub</a></td></tr>
</tbody></table></div>
<h2>How it works</h2>
<ol>
<li>You share a reel to Murph on Instagram. The link waits in a locked mailbox for up to a day.</li>
<li>You ask your agent about it. Your Mac picks up the link and fetches the clip.</li>
<li>A small program on your Mac picks the frames and stamps the time on each one.</li>
<li>Your agent looks at them and does what you asked.</li>
</ol>
${sees}
<h2>What’s been tested</h2>
<p>We’d rather you know this up front. As of December 27, 2026:</p>
<ul>
<li>A reel sent by DM opened on the Mac with pictures ready in about 7 seconds.</li>
<li>Setting up in a fresh Codex took 79 seconds.</li>
<li>Public links opened in 3 to 7 seconds for Instagram, and 3 seconds for TikTok.</li>
<li>Those were on one person’s Mac. Intel Macs and older versions of macOS haven’t been tried.</li>
</ul>
<h2>Who is Murph?</h2>
<p>A crossing guard. Reels are forever wandering off, and he gets them safely across to your computer.</p>`,
    faq: [
      ["Is Murph the same as Murf AI?", "No. Murf AI makes voices. Murph gets reels to your coding agent. They aren’t related."],
      ["Is it safe to install?", "The code is public, so you or your agent can read it first. It asks for no password, leaves nothing running, and comes off with one command: <code>~/.reel-inbox/app/install.sh --remove</code>"],
      ["Can Murph read my DMs?", "Murph only gets what you send to @sendtomurph. It has no access to your other messages."],
      ["How do I stop it?", "Send Murph STOP, or tell your agent to disconnect Murph. That deletes what was waiting."],
    ],
    more: ["send-reels-to-claude", "can-claude-watch-instagram-reels", "claude-code-watch-video-skill"],
  },
};
