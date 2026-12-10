# Fivefold Supabase connection

- Project: supabase-builder, hetzmntveheslfobynww, Seoul (ap-northeast-2).
- Table: public.fivefold_readings; exact schema is in ../supabase/schema.sql.
- Remote migration: fivefold_private_saved_readings.
- SDK: @supabase/supabase-js 2.120.0, bundled with esbuild 0.28.2.
- Browser configuration uses the existing publishable key. No secret key,
  service-role key, or database password is retrieved or published.

## Visitor flow

Exploring a sample does not create an account or save identity. Save my reading
creates or reuses a Supabase anonymous Auth session, then saves the name,
birthday, topic, chosen guide and authored preview snapshot. The most recent
ten saved readings can be reopened, updated or deleted. The SDK persists and
refreshes the session under the fivefold-auth browser storage key.

Guest access belongs to the same browser and site origin. Clearing browser data,
private browsing, or changing devices loses access. This release does not offer
cross-device recovery. Live AI readings and agent discussion remain unconnected.

## Access controls

RLS is enabled, unauthenticated API access is revoked, and all four operations
require auth.uid() = user_id. UPDATE checks both the old and new row ownership.
The owner/time index supports the recent-reading query. The existing unrelated
project tables and functions are not modified.

The security advisor reports an intentional anonymous-access policy warning:
guest Auth users have the authenticated role, but the ownership predicate still
isolates their rows. See the [Supabase anonymous-access advisor](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0012_auth_allow_anonymous_sign_ins).

## Focused verification

Live API checks covered guest sign-in, creating, reading, updating and deleting
a synthetic reading. A second guest could neither read nor update the first
guest's row; requests without a session were denied. The synthetic row was
removed afterward. JavaScript syntax and the bundled production build pass.
Local desktop and mobile browser checks also covered save, reload, reopen,
favorite restoration, topic updates and deletion. The production domain passed
the save → refresh → reopen → delete flow after deployment.

Anonymous sign-ins use the project's existing rate limits. No model calls or
additional paid services are configured. The $5 model spend and same-day key
expiry request remains part of the deferred OpenAI setup.

## Verified documentation

- https://supabase.com/changelog.md
- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/guides/database/postgres/row-level-security
