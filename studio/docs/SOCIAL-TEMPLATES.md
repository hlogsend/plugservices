# Social templates

Fill the brackets. Never put an unreleased plot point in this public file.

## Specs
Checked 25 December 2026 through search results from each platform's own pages; the pages themselves could not be opened from the build machine. Recheck before the first post.

| | TikTok | Instagram Reels | Facebook Page Reels | YouTube Shorts |
|---|---|---|---|---|
| Shape | 1080 x 1920 (our master) | 9:16 recommended | 9:16, 1080 x 1920 recommended, 540 x 960 minimum | 1080 x 1920 (our master) |
| Length | 30 s (our master) | 3 s to 15 min | 3 to 90 s | 30 s (our master) |
| Frame rate | not verified | 23 to 60 | 24 to 60 | not verified |
| Text limit | 2,200 (UTF-16) | 2,200 and 30 hashtags: third-party sources only | not verified | title 100 characters, no `<` or `>`; description 5,000 bytes |
| Post limit | private-only until the posting app passes TikTok's audit | Meta's pages disagree: 50 or 100 a day | 30 a day | not verified |
| Source | [Direct Post](https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post) | [IG media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media) | [Reels API](https://developers.facebook.com/documentation/video-api/guides/reels-publishing) | [Videos](https://developers.google.com/youtube/v3/docs/videos) |

One 30-second master fits every length limit above. Accents count for two bytes in a YouTube description.

## AI label: on every post
| Platform | How | Source |
|---|---|---|
| TikTok | "AI-generated content" switch when posting. It cannot be removed later. | [TikTok](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content) |
| Instagram, Facebook | AI label on the post. An account that **regularly** shows an AI-generated person must also label the account ("AI-generated profile" or "AI-generated Page"). Decide this before launch, since the accounts also carry real events. | [Meta](https://transparency.meta.com/enforcement/taking-action/transparency-for-ai-generated-media/) |
| YouTube | "AI use" setting at upload | [YouTube](https://support.google.com/youtube/answer/14328491) |

The caption line is an addition, not a replacement for the switch:
- EN: `Fiction. Made with AI.`
- FR : `Fiction. Réalisé avec l'IA.`

If a posting route cannot set the label, do not post through it. The Zapier upload actions show no AI-label field, so Instagram, Facebook and YouTube films are held on that route until a test proves how the label is set.

## Links
`https://plugservices.ca/?utm_source=<platform>&utm_medium=video&utm_campaign=originals&utm_content=<episode_id>-<en|fr>-calgary`
Copy them from the calendar. Test on a phone whether each link can be tapped. If not, write "Link in bio" and put the link in the profile.

## Captions
**TikTok EN**
```
[The question the film leaves, under 10 words]
[Series name], episode [n]. Who do you believe?
Fiction. Made with AI.
#shortdrama #calgary #[series]
```
**TikTok FR**
```
[La question que laisse le film, moins de 10 mots]
[Nom de la série], épisode [n]. Vous croyez qui ?
Fiction. Réalisé avec l'IA.
#minisérie #calgary #[série]
```
**Instagram EN**
```
[Opening line that works before "more"]
[One sentence of set-up, no spoiler.]
Send this to the friend who would have said something.
Find your next African event in Calgary: link in bio.
Fiction. Made with AI.
#shortdrama #calgaryevents #[series]
```
**Instagram FR**
```
[Première phrase qui se suffit à elle-même]
[Une phrase de contexte, sans rien dévoiler.]
Envoyez-le à l'amie qui, elle, aurait parlé.
Votre prochain événement africain à Calgary : lien en bio.
Fiction. Réalisé avec l'IA.
#minisérie #calgary #[série]
```
**Facebook EN**
```
[Set-up in two short sentences.]
What would you have done?
See African events in Calgary: [UTM link]
Fiction. Made with AI.
```
**Facebook FR**
```
[Mise en situation en deux phrases courtes.]
Et vous, vous auriez fait quoi ?
Les événements africains à Calgary : [lien UTM]
Fiction. Réalisé avec l'IA.
```
**YouTube EN** Title: `[Question or image] | [Series] Ep. [n]`
```
[One sentence of set-up.]
African events in Calgary: [UTM link]
Fiction. Made with AI.
```
**YouTube FR** Titre : `[Question ou image] | [Série] Ép. [n]`
```
[Une phrase de contexte.]
Événements africains à Calgary : [lien UTM]
Fiction. Réalisé avec l'IA.
```
For a film marked `cta: none`, leave out the event line.

## Pinned first comment
- EN: `Team [A] or team [B]? One word.`
- FR : `Équipe [A] ou équipe [B] ? Un seul mot.`

Use one language per post. Have a native speaker check every French caption.
