# Bloat Buddy incident response

Working plan for Gate 1, based on Master Plan v4.5 B04, B05 and D01. Approval requires a named
incident owner and backup, a monitored support contact, provider escalation contacts and a
synthetic rehearsal. Keep the roster and emergency access instructions in the owner's private
operations system.

1. **Open the incident.** Record the UTC detection time, the affected environment and features,
   the build and request IDs, the suspected exposure and the person responsible. Work from
   counts and request IDs. Store any necessary private evidence in an access-controlled incident
   folder with a retention deadline.
2. **Contain.** Disable the affected optional feature with the appropriate runtime switch. If a bad
   preview build is responsible, restore the last healthy Preview deployment. Pause public
   activation or charges through their applicable controls if they are affected. Keep the help
   page, export and deletion accessible. When a share may expose a record, revoke the affected
   links and verify the public route refuses them.
3. **Assess.** Verify which records, people, countries and processors were affected and whether
   the data was viewed, changed, lost or copied. Preserve minimally scoped evidence. Have the
   privacy decision-maker confirm which notifications are required and the earliest applicable
   deadline, using the jurisdictions named in B04. Assign approval and dispatch to named people.
   Keep health details out of notifications and support tickets.
4. **Recover.** Verify the fix with synthetic accounts. For a restore, rehearse in isolation and
   re-apply deletion tombstones before reopening service. Re-check ownership, export, deletion,
   revoked shares and any relevant flag in the target environment.
5. **Close and follow up.** Record the containment and recovery times, audience, decisions and
   owners for corrective work. The founder reviews the incident record and signs off reopening.

## Rehearsal

Simulate a report incorrectly remaining available after a correction. Revoke the synthetic link,
verify it stops opening, check that a second account cannot read the source, and confirm export
and deletion still work. Record the steps, people, elapsed time and any follow-up. Separately
rehearse a backup restore with a synthetic deleted account and confirm it remains deleted after
tombstones are replayed. Attach both results to the release evidence before Gate 1 sign-off.
