export const pages = [
  {
    slug: 'about', label: 'About', title: 'About CISO.jobs',
    intro: 'CISO.jobs brings security leadership openings together so you can compare the scope of a role before you apply.',
    sections: [
      ['Which roles we cover', 'We look for people who will lead a security program. That includes chief information security officers, deputies, regional and divisional leaders, and heads of cybersecurity. For broader security titles, we look for responsibility for information security.'],
      ['How we check openings', 'Each day we search employer career sites, public job boards and recruiting firms. We look for an active application path and check for duplicate postings. A listing can stay visible during a temporary outage while we retry the source.'],
      ['Where the details come from', 'We use job descriptions, public filings and employer announcements. AI helps find and summarize this material. We link to sources so you can check the details yourself. When we can’t confirm who the role reports to or what the security budget is, we leave that information unknown.'],
      ['How to read leadership history', 'A leadership change may reflect a promotion, a reorganization or a change in responsibilities. Public records can be incomplete. The table shows what we could document and does not explain why a role is open.']
    ]
  },
  {
    slug: 'faq', label: 'FAQ', title: 'Frequently asked questions',
    intro: 'A quick guide to reading listings, saving roles and applying.',
    sections: [
      ['How do I apply?', 'Open a listing and choose Apply on employer site. You’ll continue to the employer, its application platform or an authorized recruiter. Follow the instructions there. CISO.jobs does not receive your résumé.'],
      ['What does “posted” or “seen” mean?', 'Posted is the publication date we found for the role. When that date is unavailable, we show when we first saw the listing. The position may have been open longer.'],
      ['Why did a saved job disappear?', 'Saved jobs are stored in this browser. Switching devices, using a private window or clearing site data can change what you see. Closed roles also drop out of the active list.'],
      ['Why is the salary missing?', 'Some employers don’t publish a range. We keep non-US pay in the advertised currency and period. A US dollar salary filter can exclude roles with missing or local-currency pay.'],
      ['What if an application has closed?', 'Employers can stop accepting applications before a published deadline. Our daily checks remove confirmed closures. If the listing and the application page disagree, follow the employer’s page.']
    ]
  },
  {
    slug: 'privacy', label: 'Privacy', title: 'Privacy policy',
    intro: 'You can browse, search and save jobs without an account. You choose when to leave CISO.jobs to apply.',
    sections: [
      ['Browsing and saving jobs', 'Searches and filters run in your browser. When you save a job, the browser stores its listing ID in local storage under cisoSaved. Remove a bookmark to unsave it, or clear site data for ciso.jobs to remove the whole list. People using the same browser profile may see your saved jobs.'],
      ['Hosting and security', 'Cloudflare delivers this site. It processes technical information such as your IP address, browser details and requested pages to deliver traffic and help prevent abuse. The board does not include advertising trackers or third-party analytics scripts.'],
      ['Email alerts', 'When alerts are available, requesting them sends your email address and selected preferences to CISO.jobs. If you choose deadline reminders and leave the saved jobs option checked, the request also includes those job IDs. We use Cloudflare for storage and email delivery.'],
      ['How long alert data stays', 'Confirmation links expire after 30 minutes. We use temporary IP address and email records to limit repeated requests. Scheduled cleanup removes expired records. For confirmed subscriptions we keep preferences and delivery history to avoid duplicate alerts. Use the private links in an alert to change preferences or unsubscribe. Unsubscribing removes the subscription and associated delivery history.'],
      ['Applications and external sites', 'The application site handles the information you submit under its own privacy policy. CISO.jobs does not sell your information or give recruiters your saved list or alert preferences.']
    ]
  },
  {
    slug: 'terms', label: 'Terms', title: 'Terms of use',
    intro: 'These terms cover your use of CISO.jobs to research openings and manage saved jobs and alerts.',
    sections: [
      ['Listing accuracy', 'Openings, salaries, deadlines and reporting relationships can change. Check the original posting before relying on a detail. We cannot guarantee that every opening is current or that every public record is complete.'],
      ['Applications and hiring', 'Employers and their recruiting partners set qualifications, accept applications and make hiring decisions. A listing does not imply an endorsement or a recruiting relationship with CISO.jobs.'],
      ['Responsible use', 'Use an email address you control for alerts. Keep management links private. Don’t interfere with the service, bypass access controls or use the board to send unsolicited messages.'],
      ['Company names and logos', 'Names and marks identify the organizations associated with listings. They belong to their respective owners. Links to other sites are provided for research and applications. Those sites have their own terms.']
    ]
  }
]
