# Tulis — English Coach

Tulis is a Chrome extension that checks your English as you write. Click an underlined phrase to see a suggested edit and an explanation in Indonesian. You can review and apply the correction without leaving your draft.

- **Red underlines** come from local spelling and grammar rules. They work without an API key.
- **Purple underlines** come from an optional AI provider that reads the surrounding text for context.

## Install and try it

1. Open the [latest GitHub release](https://github.com/ifirmawan/tulis/releases/latest).
2. Under **Assets**, download the extension ZIP named `Tulis-v<version>.zip` (for example, `Tulis-v1.3.1.zip`). Skip the **Source code** archives.
3. Extract the ZIP into a folder you plan to keep. Chrome loads the extension from this folder.
4. Open `chrome://extensions` in desktop Chrome and enable **Developer mode**.
5. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
6. Refresh a page with a text box and type **We was ready for the demo.**
7. Click the red underline under **We was**. Choose **Apply** to change it to **We were**, or **Ignore** to dismiss the suggestion. Press **Esc** to close the card.

**Updating Tulis?** Extract the latest release ZIP into your existing Tulis folder, replacing the old extension files. Click **Reload** on the Tulis card in `chrome://extensions` and refresh your writing tabs.

## Enable contextual AI checks

You only need an API key if you want purple suggestions. Right-click the Tulis icon and choose **Options**, or open Tulis and click **AI settings**.

### 1. Choose who checks your writing

Select OpenAI, Google Gemini, Claude (Anthropic), or OpenRouter under **AI provider**. Choose a model available to your account. For a model outside the list, choose **Custom model ID…** and enter its exact ID. The model must support structured output using JSON Schema.

| Provider | Where to create a key | Custom model ID |
| --- | --- | --- |
| OpenAI | [OpenAI API keys](https://platform.openai.com/api-keys) | Use the model ID for the Responses API. |
| Google Gemini | [Google AI Studio](https://aistudio.google.com/apikey) | Omit the `models/` prefix. |
| Claude | [Anthropic Console](https://console.anthropic.com/settings/keys) | Use the Anthropic API model ID. |
| OpenRouter | [OpenRouter Keys](https://openrouter.ai/settings/keys) | Include the publisher prefix, as in `vendor/model`. |

Paste the key from your selected provider into **Personal API key**. Tulis already knows the provider's API endpoint.

### 2. Choose where you write

**Allowed websites** controls which websites can send your drafts for AI review. Enter one site per line. Use the address of the web app where you type.

For example, suppose you're writing a project update in an issue tracker. Your browser's address bar shows `https://tasks.example.com/projects/alpha/issues/42`. In **Allowed websites**, enter only:

```text
https://tasks.example.com
```

Replace this example with your actual site's address. Keep `https://`, the hostname, and any custom port. Leave out paths, query strings, and fragments.

**This allows AI checks across the entire site**, including other projects on the same hostname. A separate subdomain needs its own entry. Only add sites where you have permission to share drafts with the provider.

### 3. Save and test

Click **Enable and save**. Return to an approved site and type a sample update in an empty draft:

> I have finished the deployment yesterday.

Pause for 1.5 seconds. The model may suggest **I finished the deployment yesterday** because *yesterday* specifies a completed time in the past. Click a purple underline to review the explanation. Suggestions vary by model. Saving the settings does not validate the key until the first request.

## Privacy and costs

- After a typing pause, Tulis sends the **entire eligible field** to the active provider, including earlier sentences. Fields shorter than 6 or longer than 4,000 characters are skipped. Each pause can trigger another billable request.
- OpenRouter may forward your draft to a model provider. Check your provider's data policies and pricing before using work content. Tulis skips standard password fields, but can't detect every secret.
- Chrome stores the site list and model choices locally. The site list applies to every provider. Switching providers takes effect when you save. Tulis never switches automatically.
- Each provider's key stays in Chrome session storage. Re-enter it after restarting Chrome or reloading the extension. **Disable and clear all keys** stops future AI checks. Previously sent requests may still be processed.
- Local checks can run on HTTP and HTTPS pages where Chrome grants Tulis access. You can further restrict site access in Chrome's extension settings.

## Rewrite or translate a draft

Select text in a field and press **Alt + Shift + E**, or click the extension icon. With no selection, Tulis uses the whole field. The popup uses Chrome's built-in AI independently of your selected cloud provider.

| Action | What it does |
| --- | --- |
| **Proofread** | Check English grammar and spelling. Basic rules are available if Chrome's language model is unavailable. |
| **Professional** | Rewrite a draft in a professional tone. |
| **ID → EN** or **EN → ID** | Translate between Indonesian and English. |
| **Apply to field** or **Copy** | Apply the reviewed text or copy it to the clipboard. |

The popup uses Chrome’s on-device translator for Indonesian explanations. If translation is unavailable, Tulis shows any matching local grammar tips.

Keep the popup open while processing. Chrome may need to download a model on first use. Availability depends on your device, browser settings, and language pair.

## Troubleshooting

- **Only red underlines appear.** Check the active provider, session key, model access, and exact website address. Watch the lower-right corner for API errors. A successful check can also return no corrections.
- **Underlines are missing or misplaced.** Local rules check up to 20,000 characters in the active field. Embedded frames, canvas editors, and phrases split across formatting boundaries may be skipped. Use the popup to paste and copy text manually. Applying plain text can remove formatting.
- **The shortcut doesn't work.** Assign a shortcut at `chrome://extensions/shortcuts`.

## Development

No build step is required. Run `node tests/providers.cjs` with Node.js 22 to test all four provider adapters using simulated responses. The tests use no live keys and make no paid API calls.

## Publish a release

Update the three-part version in `manifest.json`, commit the change, and push the commit to GitHub. From that commit, create and push a new signed tag:

```bash
version="v$(node -p "require('./manifest.json').version")"
git tag -s "$version" -m "Tulis $version"
git push origin "refs/tags/$version"
```

The [release workflow](https://github.com/ifirmawan/tulis/actions/workflows/release.yml) checks the tag against the pinned maintainer GPG fingerprint and the manifest version. It tests the provider adapters, checks the packaged files, and publishes the ZIP with English installation instructions, a SHA-256 checksum, and GitHub-generated change notes. Keep the private signing key on your machine. The repository contains only the public key.

To test packaging locally after signing and before pushing, run `bash .github/package-release.sh "$version"` from the tagged commit. No release is published by this command.
