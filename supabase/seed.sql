-- AI Use-Case Tracker: demo data (10 example use cases)
--
-- HOW TO RUN: paste this whole file into the Supabase SQL editor and run it ONCE.
-- It is safe to run again: a use case that already exists (same author and title) is skipped.
--
-- Needs: the users ana@demo.com (Sales), marko@demo.com (Marketing) and
-- elena@demo.com (Finance) already exist, and the schema migration has been run.
-- In the SQL editor auth.uid() is null, so the triggers allow setting status and
-- manager_comment directly. This does not work through the app.
-- Demo data only. Do not run this on a project with real data.

do $$
begin
  if (select count(*) from public.profiles p
        join auth.users u on u.id = p.id
       where u.email in ('ana@demo.com', 'marko@demo.com', 'elena@demo.com')) <> 3 then
    raise exception 'Missing demo users: ana@demo.com, marko@demo.com and elena@demo.com must exist.';
  end if;

  if (select count(*) from public.departments
       where name in ('Sales', 'Marketing', 'Finance')) <> 3 then
    raise exception 'Missing departments: Sales, Marketing and Finance must exist.';
  end if;
end $$;

insert into public.use_cases
  (user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at)
select
  u.id,
  v.title,
  v.problem,
  v.ai_tool,
  d.id,
  v.hours::numeric,
  v.status,
  v.manager_comment,
  now() - v.age
from (values
  -- Ana, Sales
  ('ana@demo.com', 'Sales',
   'Drafting follow-up emails after sales calls',
   'After every call I wrote a follow-up email from scratch, which took about 15 minutes each time. I now paste my call notes into ChatGPT and get a clean draft to edit.',
   'ChatGPT', 4, 'In use',
   'Great time saver. Please share the prompt template with the team.',
   interval '27 days'),
  ('ana@demo.com', 'Sales',
   'Summarizing discovery call notes',
   'Long discovery call notes were hard to share with the team. Claude turns them into a one-page summary with next steps and open questions.',
   'Claude', 3, 'In use',
   'Works well. Make sure no confidential customer data is pasted in.',
   interval '21 days'),
  ('ana@demo.com', 'Sales',
   'Personalizing outreach to new leads',
   'Writing a personal first message for every new lead is slow. Gemini suggests an opening line based on the lead''s company and role.',
   'Gemini', 5, 'Testing',
   'Promising. Run it for one more month and report the reply rate.',
   interval '9 days'),
  ('ana@demo.com', 'Sales',
   'First drafts of sales proposals',
   'Each proposal starts from an old document and many manual edits. Copilot could create a first draft from our template and the customer brief.',
   'Copilot', 6, 'Idea',
   null,
   interval '3 days'),

  -- Marko, Marketing
  ('marko@demo.com', 'Marketing',
   'First drafts of blog posts',
   'Writing a blog post from a blank page took a full day. ChatGPT creates an outline and a first draft, and I then edit and add our own examples.',
   'ChatGPT', 8, 'In use',
   'Approved. A person must always review the final text before publishing.',
   interval '30 days'),
  ('marko@demo.com', 'Marketing',
   'Social media caption variations',
   'We need several caption versions for each campaign and channel. Claude produces variations in our tone of voice that we pick from.',
   'Claude', 2, 'In use',
   'Good results. Keep using it and keep the brand guidelines in the prompt.',
   interval '18 days'),
  ('marko@demo.com', 'Marketing',
   'Analyzing competitor websites for positioning',
   'Comparing competitor messaging by hand takes hours. An AI research tool was tried to summarize their websites and highlight differences.',
   'Other', 3, 'Rejected',
   'Rejected: the sources were not reliable enough and some facts were wrong.',
   interval '12 days'),

  -- Elena, Finance
  ('elena@demo.com', 'Finance',
   'Explaining variances in monthly reports',
   'Writing the commentary for budget variances took most of the month-end review. Copilot in Excel drafts the explanations, and I check them against the numbers.',
   'Copilot', 7, 'In use',
   'Saves a lot of time. Always verify the numbers in the source file.',
   interval '24 days'),
  ('elena@demo.com', 'Finance',
   'Checking invoices against purchase orders',
   'Matching invoices to purchase orders by hand is slow and error-prone. Claude compares the two documents and lists the differences.',
   'Claude', 5, 'Testing',
   'Test on 50 invoices first and report the error rate.',
   interval '6 days'),
  ('elena@demo.com', 'Finance',
   'Drafting payment reminder emails',
   'Reminders for late payments are written one by one. ChatGPT could draft polite reminders in three levels of urgency.',
   'ChatGPT', 1, 'Idea',
   null,
   interval '1 day')
) as v(email, department, title, problem, ai_tool, hours, status, manager_comment, age)
join auth.users u on u.email = v.email
join public.departments d on d.name = v.department
where not exists (
  select 1 from public.use_cases uc
   where uc.user_id = u.id and uc.title = v.title
);
