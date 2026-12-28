# Information Hub maintenance checklist

Use this list for the weekly read-only review and again when a publisher changes an application form, deadline or eligibility rule. Record the date, page, destination, evidence and recommended action for each finding. Keep the review separate from any release.

## Recommended order of implementation

1. **Correct guidance that could send someone to the wrong procedure.** Start with appeal routes, deadlines, family waiting periods and exceptions. Check the legislation and the responsible authority together.
2. **Check eligibility and application steps.** Verify temporary protection, IRP renewal and permission to work. Review each affected question, source card and journey in the same change.
3. **Verify destinations and add missing routes.** Open links in a browser. Check the publisher and the actual content after redirects. Keep relevant independent guidance alongside government sources.
4. **Update translations and source records.** Preserve the same meaning and destination across languages. Record unresolved checks explicitly.
5. **Test and review before release.** After an approved deployment, follow the live navigation and compare the published content with the reviewed change.

## Weekly review

- [ ] Open the [Information Hub](https://journeystoireland.socialfabricsoftware.com/resources/?lang=en) and follow its **Official guidance** link. Check that the [homepage section](https://journeystoireland.socialfabricsoftware.com/?lang=en#official-guidance) renders and that independent advisers are labelled separately.
- [ ] Check all eight topics, the moving guide, the first-week checklist and the ten English questions. Review each distinct destination once. Record incorrect redirects, broken links, temporary errors, access restrictions and indexed-only evidence separately. Retry an ambiguous failure in a normal browser before recommending removal.
- [ ] Compare the [commencement order](https://www.irishstatutebook.ie/eli/2026/si/244/made/en/print) and both tribunals. Use the date of the original protection application. Check [IPAT](https://www.protectionappeals.ie/) for applications before 12 June 2026 and [TARA](https://asylumappeals.ie/international-protection-appeals/) for applications on or after that date. Check how users find their own deadline and advice about remaining during an appeal.
- [ ] Check [sections 204–206 and transitional provisions](https://www.irishstatutebook.ie/eli/2026/act/9/enacted/en/print.html), [protection family reunification](https://www.irishimmigration.ie/coming-to-join-family-in-ireland/family-reunification-of-international-protection-holders/) and [other family routes](https://www.irishimmigration.ie/coming-to-join-family-in-ireland/). Distinguish relatives in Ireland, relatives abroad, discretionary waivers and relationships formed after entry. Check when the family application was filed.
- [ ] Revisit [temporary protection eligibility](https://www.irishimmigration.ie/information-on-temporary-protection-for-people-fleeing-the-conflict-in-ukraine/) and the [IRP renewal notice](https://www.irishimmigration.ie/irp-card-renewal-update-for-beneficiaries-of-temporary-protection-ukraine-response/). Check for the dedicated renewal form and any changed guidance on prior EU grants, evidence of departure or the transition scheme.
- [ ] Confirm the [labour market access](https://www.irishimmigration.ie/my-situation-has-changed-since-i-arrived-in-ireland/labour-market-access-permission/) application date, eligibility conditions, IPA Certificate and grant requirement against [IPAS](https://ipas.irishimmigration.ie/services/accessing-employment/). Keep [employment permits](https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/latest-updates/) and [PPS applications](https://services.mywelfare.ie/en/topics/identity-services/personal-public-service-pps-number/) separate. Avoid copying changing salary amounts.
- [ ] Review [citizenship after protection](https://www.irishimmigration.ie/changes-to-citizenship-for-people-granted-international-protection/), [IHREC Traveller and Roma guidance](https://www.ihrec.ie/topics/traveller-and-roma) and the [WRC Equal Status procedure](https://www.workplacerelations.ie/en/what_you_should_know/equal-status-and-employment-equality/equal-status/). Confirm that application dates and complaint deadlines remain clear.
- [ ] Record new, persistent and resolved findings by urgency. For each URL in [the evidence log](../app/source-info.ts), advance the consultation date only after checking the exact page, publisher and subject. An indexed result alone cannot establish that the link opened.

## Checks for a change

- [ ] Update [shared links](../app/protection-guidance.ts), [Hub cards](../app/resources/page.tsx), [questions](../app/resources/immigration-questions.ts), [homepage](../app/page.tsx) and [no-script links](../github-pages/index.html) where affected. Review the journey and Fact or Fiction material for inconsistent advice.
- [ ] Check all 15 language options, including the inclusive cut-off, translated titles, search destinations and right-to-left layouts. Record which wording has had fluent-speaker review.
- [ ] Run `npm run typecheck:pages`, `npm run lint`, `npm test` and `npm run test:browser`. Verify a mobile and desktop layout, keyboard access, enlarged text, filters and deep links. Confirm the full browser suite passes on Chromium, Firefox and WebKit for the revision being reviewed.
- [ ] After publication, repeat the live checks against the new revision. Record the deployed revision, card count, any unresolved access restrictions and the next review date.

## Review on 28 December 2026

The live Hub showed 45 cards. The Official guidance link opened the correct section. All 19 Citizens Information destinations and the IHREC Traveller and Roma page opened in a browser. The earlier retrieval failures did not establish broken links.

The proposed update brings the Hub to 51 distinct destinations. Both appeal procedures, MyWelfare, the employment permit notices, WRC Equal Status and IPO directions were retrieved. The six ISD task pages were corroborated through indexed official guidance and remain undated. Recheck direct access and the dedicated renewal form at the next review. Translated changes still need fluent-speaker review. Publication and post-release checks are pending.
