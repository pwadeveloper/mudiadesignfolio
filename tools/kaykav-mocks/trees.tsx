// Renders the LMS's real components to static HTML with sample data,
// for the portfolio case study. Not part of the LMS; never committed.
import * as React from 'react';
import Link from 'next/link';

import { BrandLogo } from '@/components/brand-logo';
import { Arrow } from '@/components/icons/arrow';
import { CourseLessonNavigator } from '@/components/progress/course-lesson-navigator';
import { LessonView } from '@/components/player/lesson-view';
import { CourseRowCard } from '@/components/courses/course-row-card';
import { SiteHeader } from '@/components/site-header';
import { AppSidebar } from '@/components/app-shell/app-sidebar';
import { AppTopBar } from '@/components/app-shell/app-top-bar';
import {
  ListRow,
  Page,
  PageHeader,
  Panel,
  Section,
  StatTile,
  StatusBadge,
  FilterTabs,
} from '@/components/layout/page';
import { ContentIcon } from '@/components/content/content-icon';
import { Button } from '@/components/ui/button';
import { OrderActions } from '@/app/(app)/admin/orders/order-actions';

export const TREES: Record<string, { path: string; el: () => React.ReactElement }> = {};
const put = (name: string, path: string, el: React.ReactElement) => { TREES[name] = { path, el: () => el }; };

/* ---------- the real Built, Not Prompted outline (public syllabus) ---------- */
const L = (id: string, title: string, kind: 'video' | 'text' | 'quiz', completed: boolean) => ({
  id, title, kind, href: `#${id}`, completed, required: true,
});
const modules = [
  { id: 'm1', title: 'About the Tutors', lessons: [L('l1', 'About Mudia', 'video', true), L('l2', 'About Miracle', 'video', true), L('l3', 'Vibe Coding Vs Shipping Real Products', 'text', true)] },
  { id: 'm2', title: 'Setting Up', lessons: [L('l4', 'Setting up Antigravity (Account and Workspace)', 'video', true), L('l5', 'Setting up Claude', 'video', true), L('l6', 'Setting Up GitHub', 'video', true), L('l7', 'Setting up a Deployment Environment Pt. 1', 'video', true), L('l8', 'Setting up a Deployment Environment Pt. 2', 'video', true), L('q2', 'Setting Up: check-in', 'quiz', true)] },
  { id: 'm3', title: 'Architecture before Code', lessons: [L('l9', 'Why most AI built apps fail', 'video', false), L('q3', 'Architecture check', 'quiz', false), L('l10', 'Your first usable project', 'video', false), L('l11', 'Cohort 1 Recording Pt.1', 'video', false), L('l12', 'Cohort 1 Recording Pt.2', 'video', false)] },
  { id: 'm4', title: 'Foundations for Your Live Product', lessons: [L('l13', 'Cohort 1 Recording Pt.1', 'video', false), L('l14', 'Cohort 1 Recording Pt.2', 'video', false), L('l15', 'Cohort 2 Recording Pt.1', 'video', false), L('l16', 'Cohort 2 Recording Pt.2', 'video', false)] },
  { id: 'm5', title: 'The Build Loop', lessons: [L('l17', 'Build Loop Cohort 1 Recording Pt.1', 'video', false), L('l18', 'Build Loop Cohort 2', 'video', false)] },
  { id: 'm6', title: 'Frontend Visuals with Claude', lessons: [L('l19', 'UI Skills With Claude Pt.1', 'video', false), L('l20', 'UI Skills With Claude 2', 'video', false)] },
  { id: 'm7', title: 'Offline Sync', lessons: [L('l21', 'Offline Sync Part 1', 'video', false)] },
].map((m) => ({
  ...m,
  completedLessons: m.lessons.filter((l) => l.completed).length,
  totalLessons: m.lessons.length,
}));

const p = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] });
const h2 = (text: string) => ({ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text }] });

const lessonBase = {
  id: 'l9', module_id: 'm3', slug: 'why-most-ai-built-apps-fail', position: 1,
  is_preview: false, required: true, video_ready: true,
};

/* ---------- lesson top bar: copied from the lesson page ---------- */
const barLink = 'text-body-sm text-muted hover:text-ink inline-flex min-h-11 items-center transition-colors';
function TopBar({ courseTitle }: { courseTitle: string }) {
  return (
    <header data-testid="lesson-top-bar" className="surface-brand border-rule sticky top-0 z-10 shrink-0 border-b">
      <div className="mx-auto flex h-14 w-full max-w-[1280px] items-center gap-4 px-5 md:px-12">
        <Link href="/" aria-label="Kaykav Academy home" className="hidden shrink-0 sm:inline-flex">
          <BrandLogo className="h-8" />
        </Link>
        <span aria-hidden="true" className="bg-rule hidden h-6 w-px sm:block" />
        <Link href="#" className="group text-body-sm text-ink inline-flex min-w-0 items-center gap-2 font-semibold transition-opacity hover:opacity-70">
          <Arrow direction="left" />
          <span className="truncate">{courseTitle}</span>
        </Link>
        <nav aria-label="Account" className="ml-auto flex shrink-0 items-center gap-6">
          <Link href="#" className={barLink}>My courses</Link>
          <form><button type="button" className={barLink}>Log out</button></form>
        </nav>
      </div>
    </header>
  );
}

function LessonPage({ lesson, current, quiz }: { lesson: any; current: string; quiz?: any }) {
  return (
    <>
      <TopBar courseTitle="Built, Not Prompted" />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 pt-12 pb-24 md:px-12 md:pt-0 md:pb-0">
        <div className="grid flex-1 gap-y-10 md:grid-cols-12 md:items-start md:gap-x-6 md:gap-y-0">
          <CourseLessonNavigator modules={modules as any} currentLessonId={current} />
          <div className="min-w-0 md:col-span-8 md:col-start-5 md:pt-12 md:pb-24">
            <div className="w-full max-w-[720px]">
              <LessonView
                lesson={lesson}
                playbackUrl={lesson.kind === 'video' ? 'https://example.invalid/manifest.m3u8' : null}
                resumeAt={0}
                completed={false}
                courseSlug="built-not-prompted"
                nav={{ href: '#next', title: lesson.kind === 'quiz' ? 'Your first usable project' : 'Architecture check', isLast: false }}
                quiz={quiz ?? null}
                quizBestScore={0}
                quizPassed={false}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

/* 1. Video lesson */
put('lesson-video', '/learn/built-not-prompted/architecture-before-code/why-most-ai-built-apps-fail', (
  <LessonPage current="l9" lesson={{
    ...lessonBase, title: 'Why most AI built apps fail', kind: 'video', video_duration: 480,
    body: { type: 'doc', content: [
      p('Most apps built with AI tools never make it past the demo. Not because the tools are weak, but because nobody decided what the app was before asking for it.'),
      h2('What you will take away'),
      p('The three places an AI-built app usually breaks, and the one page of decisions that prevents all three. Download the working file below and fill it in as you watch.'),
    ] },
    assets: [{ id: 'a1', filename: 'architecture-worksheet.pdf', mime_type: 'application/pdf', size_bytes: 184_320 }],
  }} />
));

/* 2. Quiz lesson */
const opt = (id: string, label: string, position: number) => ({ id, label, position });
put('lesson-quiz', '/learn/built-not-prompted/architecture-before-code/architecture-check', (
  <LessonPage current="q3" lesson={{
    ...lessonBase, id: 'q3', slug: 'architecture-check', title: 'Architecture check', kind: 'quiz', video_duration: null,
    body: { type: 'doc', content: [p('Three questions on the module so far. You need 70% to pass, and you can retake it as often as you like.')] },
    assets: [],
  }} quiz={{
    id: 'quiz1', lessonId: 'q3', passMark: 70, questions: [
      { id: 'qq1', prompt: 'What should exist before you ask an AI tool to write any code?', position: 1, options: [opt('o1', 'A logo and a colour palette', 1), opt('o2', 'A written description of what the app does and for whom', 2), opt('o3', 'A paid hosting plan', 3)] },
      { id: 'qq2', prompt: 'Where do most AI-built apps break first?', position: 2, options: [opt('o4', 'When real data and real users arrive', 1), opt('o5', 'On the landing page', 2), opt('o6', 'In the app store review', 3)] },
      { id: 'qq3', prompt: 'What makes a project count as shipped in this course?', position: 3, options: [opt('o7', 'It runs on your laptop', 1), opt('o8', 'A screenshot of the finished screens', 2), opt('o9', 'It is live at a link anyone can open', 3)] },
    ],
  }} />
));

/* 4. My courses */
const cover = (n: string) => ({ url: `../img/cover-${n}.webp` });
put('my-courses', '/learn', (
  <>
    <SiteHeader signedIn account={{ email: 'student@example.com', isAdmin: false } as any} />
    <Page>
      <PageHeader title="My courses" />
      <ul className="flex flex-col gap-6">
        <li><CourseRowCard title="Built, Not Prompted" subtitle="Building Web Applications with Ai" cover={cover('bnp') as any} href="#" progress={{ completed: 9, total: 21 }}
          action={{ href: '#', label: 'Resume: Why most AI built apps fail' }} links={[{ href: '#', label: 'Course overview' }]} /></li>
        <li><CourseRowCard title="Druids Alpha Masterclass" subtitle="AI and Business of Design" cover={cover('druids') as any} href="#" progress={{ completed: 89, total: 89 }}
          action={{ href: '#', label: 'Review course' }} links={[{ href: '#', label: 'Course overview' }, { href: '#', label: 'Certificate' }]} /></li>
        <li><CourseRowCard title="Building a Better Creative Business" subtitle="Research, business decisions and systems for creative professionals" cover={cover('bcb') as any} href="#" progress={{ completed: 0, total: 26 }}
          action={{ href: '#', label: 'Start course' }} links={[{ href: '#', label: 'Course overview' }]} /></li>
      </ul>
    </Page>
  </>
));

/* 5. Admin overview (sample counts) */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-1 flex-col lg:flex-row">
      <AppSidebar email="admin@example.com" isAdmin />
      <div className="flex min-w-0 flex-1 flex-col"><AppTopBar />{children}</div>
    </div>
  );
}
put('admin-overview', '/admin', (
  <Shell>
    <Page>
      <PageHeader title="Overview" description="Author courses, verify bank-transfer payments and grant access — everything that keeps the academy running."
        actions={<Button asChild><Link href="#">New course</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile href="#" icon="course" label="Courses" value={4} hint="3 published · 1 pre-order" />
        <StatTile href="#" icon="order" label="Awaiting verification" value={2} hint="Orders need checking" />
        <StatTile href="#" icon="student" label="Students" value={36} hint="36 with a course" />
        <StatTile href="#" icon="order" label="Locked-out buyers" value={<span>0</span>} hint="Must read zero — all clear" />
      </div>
      <Section title="Manage">
        <Panel list>
          <ListRow href="#" icon="course" title="Courses" description="Write lessons, upload video, set prices and publish." />
          <ListRow href="#" icon="order" title="Orders" description="Match bank transfers to orders and grant access." />
          <ListRow href="#" icon="invite" title="Invites" description="Give a student a course by email, one at a time or by CSV." />
          <ListRow href="#" icon="discount" title="Discounts" description="Create a code, see who used it, and disable it." />
        </Panel>
      </Section>
    </Page>
  </Shell>
));

/* 6. Admin orders (sample buyers) */
const orders = [
  { id: 'o1', name: 'Amaka Bello', course: 'Built, Not Prompted', email: 'amaka@example.com', phone: '0803 000 0001', since: '12 min ago', amount: '₦75,000.37', status: 'awaiting_verification' },
  { id: 'o2', name: 'Tunde Okafor', course: 'Building a Better Creative Business', email: 'tunde@example.com', phone: '0803 000 0002', since: '2h ago', amount: '₦25,000.81', status: 'awaiting_verification' },
  { id: 'o3', name: 'Ngozi Eze', course: 'Druids Alpha Masterclass', email: 'ngozi@example.com', phone: '0803 000 0003', since: '1d ago', amount: '₦200,000.14', status: 'verified' },
];
const LABEL: Record<string, string> = { awaiting_verification: 'Awaiting verification', verified: 'Verified', rejected: 'Rejected' };
function OrdersList() {
  const [st, setSt] = React.useState<Record<string, string>>(() => Object.fromEntries(orders.map((o) => [o.id, o.status])));
  React.useEffect(() => {
    (window as any).__EMAILS__ = Object.fromEntries(orders.map((o) => [o.id, o.email]));
    const on = (e: any) => setSt((s) => ({ ...s, [e.detail.id]: e.detail.status }));
    window.addEventListener('kk-order', on); return () => window.removeEventListener('kk-order', on);
  }, []);
  return (
    <Panel list>
      {orders.map((o) => {
        const status = st[o.id];
        return (
          <div key={o.id} data-order={o.id} className="flex flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:gap-6">
            <div className="flex min-w-0 flex-1 items-start gap-4">
              <ContentIcon kind="order" />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-body text-ink font-semibold">{o.name}<span className="text-muted font-normal"> · {o.course}</span></p>
                <p className="text-body-sm text-muted truncate">{o.email} · {o.phone}</p>
                <p className="text-caption text-muted">Claimed {o.since}</p>
              </div>
            </div>
            <div className="flex flex-col md:items-end">
              <span className="text-caption text-muted">Match exactly</span>
              <span className="font-display text-h4 text-ink tabular-nums">{o.amount}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 md:w-[260px] md:justify-end">
              <StatusBadge tone={status === 'verified' ? 'positive' : status === 'rejected' ? 'negative' : 'attention'}>{LABEL[status]}</StatusBadge>
              <OrderActions orderId={o.id} status={status as any} />
            </div>
          </div>
        );
      })}
    </Panel>
  );
}
put('admin-orders', '/admin/orders', (
  <Shell>
    <Page>
      <PageHeader title="Orders" description="Manual bank-transfer orders. Match the exact amount against your bank statement, then confirm to grant access." />
      <FilterTabs label="Status filter" items={[
        { href: '#', label: 'All', active: true }, { href: '#', label: 'Awaiting verification', active: false },
        { href: '#', label: 'Awaiting payment', active: false }, { href: '#', label: 'Verified', active: false }, { href: '#', label: 'Rejected', active: false },
      ]} />
      <OrdersList />
    </Page>
  </Shell>
));
