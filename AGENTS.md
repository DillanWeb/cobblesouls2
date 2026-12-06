<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public community content separate from retired competitive state so old gameplay data is preserved without exposing parallel systems.
- Use UUID-keyed, versioned Minecraft snapshots through authenticated server routes; gameplay is never writable from browser clients.
- Keep catalog provenance and explicit availability per installed content version; never infer server availability from a generic Pokédex.
- Enforce administrator roles in database RLS and server handlers; never use browser storage or hardcoded credentials for authorization.
- Separate gameplay tables by privacy scope and default public consent to false; collection and activity reads must check parent consent.
- Use the shared email frame and inline email tokens for auth templates, keeping action-specific links intact and the logo URL absolute so mail clients can render it outside the app.
- Enforce verified email and AAL2 TOTP MFA in server middleware and authenticated route guards, keep privileged Minecraft linking/disconnect RPCs restricted to service_role behind server functions, and apply HTTP security headers in `src/server.ts` without blocking preview iframes.
- Keep the Fabric integration in an independent Gradle module under mods; the web runtime cannot execute Java and server secrets must never ship in a client modpack.
- Use Zod input prefaults for nested defaults; output defaults bypass child validation and can omit explicit privacy flags.
- Check database session_2fa_satisfied in verified account middleware before privileged server calls; RLS alone cannot guard service-role operations.
- Retire previous Minecraft HMAC keys at an explicit deadline; indefinite overlap defeats key rotation.
