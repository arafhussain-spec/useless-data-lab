# Useless Data Labs: Instagram automation

This repository contains a disabled-by-default publishing pipeline. It is not deployed, and no Instagram account has been created, connected or posted to. The owner must complete account authorization and enable the workflow.

## Schedule and content

- Proposed publish time: 18:17 Istanbul (UTC+3), daily (21:17 Bangladesh). GitHub scheduling can be delayed; the minutes are offset from the top of the hour.
- Initial queue: six launch posts plus 60 distinct scenario topics = 66 posts, or 66 days at one post/day.
- Formats: illustrated launch posts, a five-slide launch carousel, recurring analytical graphics, typographic posters and three-slide carousels.
- Every computed study produces a caption and 1080 × 1350 JPEG(s) from declared assumptions. No measured real-world data is invented.
- Source pictures are fixed original AI-generated illustrations in the launch collection. Later scenario art is template-based; fresh bespoke illustrations would require a separate visual-production service or new art assets.
- The queue stops when exhausted rather than recycling topics. Add carefully reviewed, unique model entries to catalog.cjs to refill it. No paid AI API or social scheduler is needed for this prepared route.

## Step 1: Create the brand account

Create a new Instagram account directly in the Instagram app or https://www.instagram.com/accounts/emailsignup/. Try @uselessdatalabs (availability not checked). Use your own email and secure password. Complete any verification yourself. Convert it to a professional Business account through Settings and activity > Account type and tools or the professional account setup flow. Creator is also supported by Instagram Login, but Business is the recommended brand choice. Professional accounts are public.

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

Visit https://developers.facebook.com/apps/ and follow Meta's Instagram API with Instagram Login setup for a professional account that you control. Create an app, add Instagram, and grant the basic account and content-publishing permissions in the current Meta app dashboard. This solution uses graph.instagram.com, not the Facebook Login path. Connect the new UDL account using Meta's official authorization flow, not a username/password script. Account roles, testing/live mode, access level or app review may need configuration depending on Meta's current requirements. Do not bypass verification or review.

Obtain a valid Instagram User access token and the numeric ID for the authorized account. For the identity check, use the account ID returned by the Instagram API /me?fields=id,username response. If the dashboard presents a different login/product, stop and configure Instagram Login before using this code. Use the supported API version shown in your app dashboard (format vXX.0). The code does not guess a version. Token expiration and permissions must be monitored and maintained; this package does not automate credential renewal.

Meta overview/changelog: https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/
Content publishing reference: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/

## Step 4: Set repository secrets/variables

GitHub repo > Settings > Secrets and variables > Actions.

Repository **secrets**:
- IG_ACCESS_TOKEN — authorized token, entered on GitHub directly.
- IG_USER_ID — account numeric ID.

Repository **variables**:
- IG_API_VERSION — configured version, e.g. vXX.0 (replace with the actual supported value).
- IG_EXPECTED_USERNAME — selected UDL username, without @.
- UDL_AUTOPUBLISH — leave unset or false until verification and consent.

Never paste credentials in chat, a README, a commit or an issue. The token is sent only to the official Meta API. The workflow verifies the exact username and account ID before any publication.

## Step 5: Test before enabling

In GitHub Actions > UDL Instagram publisher > Run workflow, choose **preview**. Download udl-post-preview from the Actions artifact; this renders the first pending post without making a claim or posting.

Then choose **verify**. This validates the token's account identity without creating a media container or posting. It does not prove the content-publishing permission.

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

Visual outputs are stored in automation-preview/ locally, which is gitignored. Unit tests mock remote Meta responses; they do not exercise real authentication or live posting. The first real end-to-end publish must be completed after account setup.

Official GitHub reference: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
