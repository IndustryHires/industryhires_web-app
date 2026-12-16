# IndustryHires User Manual

IndustryHires is a screened industrial hiring platform for Gujarat's chemical and manufacturing belts (Ankleshwar, Panoli, Jhagadia, Dahej). Every organization is verified, every job is moderated, and no candidate profile reaches an employer without operations screening and explicit release.

## Roles at a glance

| Role | Portal | Register |
|------|--------|----------|
| Candidate | `/candidate` | `/register?role=candidate` |
| Company (plant / factory) | `/org` | `/register?role=company` |
| Recruitment Agency | `/org` | `/register?role=agency` |
| Admin (operations) | `/admin` | Seeded only; never public |

Public pages: Home `/`, Search Jobs `/jobs`, Candidates `/candidates`, Companies `/companies`, Recruitment Agencies `/agencies`, About `/about`, Contact `/contact`, Privacy `/privacy`, Terms `/terms`, Guidelines `/guidelines/candidates|employers|agencies`.

## Finding jobs (everyone)

1. On the homepage, enter a **Designation**, pick a **Department** and **Location**, then choose **Search jobs**. You land on `/jobs` with those filters applied.
2. Use the **Jobs by Department / Location / Industry** blocks to jump to a filtered list.
3. On `/jobs`, refine by skill, minimum experience, and disclosed salary. Filters are kept in the URL so you can share or bookmark a search.
4. Open a job to see the role, skills, qualifications, and how screening works.

## Candidates

1. **Register** at `/register?role=candidate` and verify your email.
2. **Complete your profile** (`/candidate/profile`): experience, skills, qualifications, preferred belts.
3. **Upload resumes** (`/candidate/resumes`): PDF, DOC, or DOCX up to 5 MB, up to 5 resumes. A resume must be ready (validated) before it can be used.
4. **Apply** from a job page: choose a resume and confirm the sharing consent. Your resume is shared with the employer only if you are shortlisted and released.
5. **Track** progress on `/candidate/applications`: screening, shortlisted/released, interview details, and final outcome.

Read the [Candidate Guidelines](/guidelines/candidates) for conduct rules. IndustryHires never charges candidates.

## Companies

1. **Register** at `/register?role=company`.
2. **Complete the organization profile** and **submit verification** (GST, factory registration, or letterhead) at `/org/verification`. An admin must approve it.
3. **Create a job** at `/org/jobs/new` and submit it for moderation. It becomes public once an admin publishes it.
4. **Manage the team** at `/org/members` (Owner, Admin, Recruiter).
5. **Review released candidates** at `/org/applications`: download resumes, schedule interviews, and record hiring outcomes.

Read the [Employer Guidelines](/guidelines/employers).

## Recruitment agencies

Agencies follow the company flow (`/register?role=agency`) with two additions:

- Confirm the **client mandate** and add audit notes on every role.
- Choose whether the **client company name** is public or confidential on listings.

Read the [Agency Guidelines](/guidelines/agencies).

## Admins

- `/admin/organizations`: approve or reject verification requests.
- `/admin/jobs`: moderate submitted jobs before publication.
- `/admin/screening`: screen applications, add internal notes, and release shortlisted candidates to the hiring organization.
- `/admin/candidates` and `/admin/audit-logs`: review candidates and the audit trail.

## Installing the app (PWA)

IndustryHires is installable. In Chrome or Edge, use **Install app** in the address bar; on Android choose **Add to Home screen**; on iOS Safari choose **Share → Add to Home Screen**. The app opens in its own window and shows the cached homepage if you are offline. Job data and signed-in pages always need a connection.

## Getting help

Use [Contact Us](/contact) for questions about registration, verification, or listings.
