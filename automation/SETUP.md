# Useless Data Labs: Instagram automation

This repository is deployed at https://arafhussain-spec.github.io/useless-data-lab/. The brand account @uselessdatalabs is created and professional. The Meta app is set up with Unified Login; authorization and the real-token test are still pending. Publishing is disabled until verification and explicit activation. No publication has been made.

## Schedule and content

- Proposed publish time: 18:17 Istanbul (UTC+3), daily (21:17 Bangladesh). GitHub scheduling can be delayed; the minutes are offset from the top of the hour.
- Initial queue: six launch posts plus 60 distinct scenario topics = 66 posts, or 66 days at one post/day.
- Formats: illustrated launch posts, a five-slide launch carousel, recurring analytical graphics, typographic posters and three-slide carousels.
- Every computed study produces a caption and 1080 × 1350 JPEG(s) from declared assumptions. No measured real-world data is invented.
- Source pictures are fixed original AI-generated illustrations in the launch collection. Later scenario art is template-based; fresh bespoke illustrations would require a separate visual-production service or new art assets.
- The queue stops when exhausted rather than recycling topics. Add carefully reviewed, unique model entries to catalog.cjs to refill it. No paid AI API or social scheduler is needed for this prepared route.

## Step 1: Create the brand account

The brand account @uselessdatalabs already exists. For a replacement account, create it directly in the Instagram app or https://www.instagram.com/accounts/emailsignup/. Use your own email and secure password. Complete any verification yourself. Convert it to a professional Business account through Settings and activity > Account type and tools or the professional account setup flow. Creator is also supported by Instagram Login, but Business is the recommended brand choice. Professional accounts are public.

Profile name: Useless Data Labs | Data & Satire

Bio:
Ridiculous questions. Legitimate mathematics.
Data nobody asked for.
Visual essays • experiments • scientific satire.

Upload the profile logo from the branding package and set the profile link once GitHub Pages is launched.

Official account guide: https://business-auth.facebook.com/business/instagram/getting-started

## Step 2: Make a new public GitHub repository

Create a repository named useless-data-lab, extract this archive, and commit all project files, including the hidden .github/workflows/instagram.yml folder. Use the default branch (usually main). The public repository is necessary for this implementation because Meta must fetch the generated JPEGs without authentication. The intended posts and their captions will be publicly readable in the repo; **never commit secrets or private data**. Standard GitHub-hosted Actions runners are free for public repositories, subject to service limits.

Enable repository Issues and watch the repository or configure GitHub notifications so blocked-post review requests reach you. The workflow creates a single open issue for a blocked topic, rather than repeatedly notifying on the same unresolved content. Check that branch rules permit the publishing bot to commit and push on the default branch. A failed push before publishing stops the run. Follow https://docs.github.com/en/actions/concepts/billing-and-usage and https://docs.github.com/en/actions/concepts/security/github_token for current rules.

GitHub Pages is optional for publishing; the workflow uses an immutable raw GitHub URL for each already-committed JPEG. Pages can host the separate interactive research site.

## Step 3: Authorize the Meta app

Open the existing app from https://developers.facebook.com/apps/. Its dashboard offers **Instagram API with Unified Login**, not the older Instagram Login route. Use a Facebook Login for Business configuration bound to the dedicated brand business portfolio and authorize only @uselessdatalabs. Accept any outstanding Instagram tester invitation in Meta/Instagram first. Do not use the broad template if it requests unrelated ads, messages, comments, or personal-account access. Request only the permissions needed for basic account access and content publishing (Instagram permissions `instagram_basic` and `instagram_content_publish`); confirm the actual required configuration and asset tasks in Meta. Account roles, business verification and app review may be required.

Use Meta's official authorization flow to obtain the appropriate business integration system-user access token. No personal account password, app secret, or raw access token belongs in this repository or chat. Follow the dashboard for token validity and renewal. Do not assume a token never expires; revocation or loss of access must stop publication.

**Compatibility in v0.5.1:** Set `IG_API_MODE=unified` for this app. It uses `https://graph.facebook.com/{version}/me/assigned_instagram_accounts?fields=id,username` to verify the assigned account, then `/{IG_USER_ID}?fields=id,username` to cross-check the exact profile. The assigned account list must contain only the authorized UDL profile; extra accounts cause a refusal. The system-user ID from `/me` is not the Instagram user ID. In either API mode the publisher uses `/{IG_USER_ID}/media` and `/{IG_USER_ID}/media_publish`, with container status polling and ordered carousel children. Use the numeric ID returned for the actual Instagram account and the API version shown by the dashboard. The code does not guess the version or send a token to an alternate host.

For an existing legacy Instagram Login app only, `IG_API_MODE=instagram_login` retains the prior `graph.instagram.com` and `/me?fields=id,username` route, with its own compatible Instagram user access token and permissions. Do not use legacy credentials with Unified Login.

Official Meta documentation: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/
Official assigned Instagram account reference: https://developers.facebook.com/docs/graph-api/reference/user/assigned_instagram_accounts/
Official publishing reference: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media_publish/

## Step 4: Set repository secrets/variables

GitHub repo > Settings > Secrets and variables > Actions.

Repository **secrets**:
- IG_ACCESS_TOKEN — authorized token, entered on GitHub directly.
- IG_USER_ID — account numeric ID.

Repository **variables**:
- IG_API_MODE — `unified` for our new Meta app; no implicit fallback.
- IG_API_VERSION — configured version, e.g. vXX.0 (replace with the actual supported value).
- IG_EXPECTED_USERNAME — selected UDL username, without @.
- UDL_AUTOPUBLISH — leave unset or false until verification and consent.

Never paste credentials in chat, a README, a commit or an issue. The token is sent only to the official Meta API. The workflow verifies the exact username and account ID before any publication.

## Step 5: Test before enabling

In GitHub Actions > UDL Instagram publisher > Run workflow, choose **preview**. Download udl-post-preview from the Actions artifact; this renders the first pending post without making a claim or posting.

Then choose **verify** while UDL_AUTOPUBLISH is false/unset. This validates the token and exact assigned account identity using GET requests only, without creating a media container or posting. Inspect the Meta dashboard to confirm content-publishing permission separately; read-only verification does not prove a successful write or asset eligibility for publishing. If verification fails, stop and resolve the configuration. Do not activate the pipeline until this check has passed.

When the preview and account verification are correct, set UDL_AUTOPUBLISH=true only if you authorize live, fully automatic posting. You can manually run **publish** once and confirm the actual post on the new Instagram page. Scheduled runs will subsequently attempt one post per day. Do not enable the flag unless the repository is fully configured and you are ready for publication. A scheduled job may run shortly after you enable it.

To pause, set UDL_AUTOPUBLISH=false or disable the workflow in Actions. That stops new scheduled posts; it does not unsend a publication already underway.

## Editorial checkpoint — automatic pass, exception-only review

Before any live claim, the publisher verifies the candidate against the reviewed catalog and original asset checksums. Each approved post has a machine-readable `review.json` containing the evidence classification, explicit inputs, independently computed result, relevance rationale, duplicate check, caption hash and exact JPEG hashes in carousel order. The gate is rerun before publishing, and the public media bytes must match those reviewed locally. An Istanbul calendar-day limit also stops a second confirmed post on the same day, including manual runs.

**Source authentication:** The current queue contains original UDL hypothetical models and a brand editorial, not externally observed research. The math is recomputed independently and the presentation must clearly disclose hypothetical assumptions. No invented citations or real-world data claims pass this gate. Unreviewed topics, edited source assets and unsupported empirical claims are blocked.

For a future real-data post, establish a documented evidence adapter before allowing publication: authentic primary publisher, retrievable source URL and retrieval date, evidence extracted from the actual dataset or document, reproducible calculation, accurate scope/units, corroboration when necessary, and explicit source attribution in the caption. A reachable link alone is not proof of a factual claim. This version deliberately does **not** claim to independently authenticate external web sources.

**Relevance and genuineness:** The initial catalog has a record-specific approved hash and relevance rationale. Exact duplicates and repeated published content fingerprints are blocked, as are changed captions, invalid images or changed carousel order. Human-level aesthetic quality, originality, contextual relevance, and prose truth cannot be guaranteed by software alone; the gate restricts automatic publishing to these reviewed original scenarios. New or modified topics must receive editorial review and a deliberate update to `automation/reviewed-catalog.json`. No automatic registry regeneration in production.

**Exceptions only:** A failed pre-publication checkpoint prevents the Instagram claim, records a sanitized failure reason, and opens a GitHub issue if Issues are enabled. A publish-stage exception also opens a reconciliation issue; never automatically retry an uncertain publish. Configure repository notifications to receive review alerts. No per-post approval is required for a passing topic. A blocked topic stops the queue until corrected; no silent bypass or fallback post.

## Publication safety and recovery

The pipeline first selects an unused queue entry, checks the one-per-day limit, runs the editorial gate, renders and verifies JPEGs, saves the caption, manifest and review report, and commits an in-flight claim to the default branch. It verifies public image availability and calls the official two-phase container/publish API for the single post or carousel. It only marks an entry published once Meta returns a numeric media ID. The ledger is automation/state.json.

Do not blindly rerun a failed or timed-out publication. If an in-flight claim remains, future runs stop. Inspect the Instagram profile and the Actions log. If the post exists, obtain the verified Instagram media ID and reconcile it locally:

    node automation/pipeline.cjs reconcile POST_ID VERIFIED_MEDIA_ID

If and only if you are certain the post was not published:

    node automation/pipeline.cjs reset-confirmed POST_ID CONFIRMED_NOT_PUBLISHED

Commit and push the reconciled ledger. Publish retries are not automatic, to avoid duplicate posts.

Use Actions to inspect failures, authorization expiry, and content queue exhaustion. A manual token update or provider reauthorization may be needed periodically. Review queue quality and refill before the 66-day supply runs out.

## Local testing

    npm install
    npm test
    npm run preview

Visual outputs are stored in automation-preview/ locally, which is gitignored. Unit tests mock both Meta login routes, verify-only requests, account assignment and pagination, wrong-account rejection, credential-safe errors, single-image and carousel publishing. They do not exercise real authentication or live posting. The first real end-to-end publish must be completed after account setup.

Official GitHub reference: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
