import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { onUnmounted, watchEffect } from "vue";
import { AppWindow, ArrowRight, House, KeyRound, LogIn, ShieldAlert, ShieldCheck, UserPlus, Users, UsersRound } from "@lucide/vue";
import AppShell from "../components/AppShell/AppShell.vue";
import Badge from "../components/Badge/Badge.vue";
import Button from "../components/Button/Button.vue";
import Card from "../components/Card/Card.vue";
import EmptyState from "../components/EmptyState/EmptyState.vue";
import Footer from "../components/Footer/Footer.vue";
import PageHeader from "../components/PageHeader/PageHeader.vue";
import PageHero from "../components/PageHero/PageHero.vue";
import PageSection from "../components/PageSection/PageSection.vue";
import Table from "../components/Table/Table.vue";
import type { TableColumn } from "../components/Table/table";
import Tabs from "../components/Tabs/Tabs.vue";
import Timeline from "../components/Timeline/Timeline.vue";

/**
 * Pages built only from sections: each band is the page's width and as tall
 * as its content (a PageHero, a PageHeader, a Table, an EmptyState, a
 * Timeline), one after another. Not part of the library itself.
 *
 * The app page sets its own accent colour, as each app does in its CSS
 * (--color-accent, --color-accent-fg, --color-focus on :root): try the
 * control to see Keston blue, ID's blue, Admin's violet and Keston UI's gold.
 */
const meta = {
  title: "Examples/Page sections",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<{ app: string }>;

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

/** A product's marketing page: hero, features, what's new, and a last call to action. */
export const MarketingPage: Story = {
  render: () => ({
    components: { PageHero, PageSection, Card, Button, Badge, Timeline, Footer, ArrowRight },
    setup: () => ({
      features: [
        { icon: Users, title: "Everyone in one list", text: "Staff, students and guests, with the apps and licences each has." },
        { icon: KeyRound, title: "Passkeys", text: "Sign in with a fingerprint, face or security key, no password to forget." },
        { icon: ShieldCheck, title: "Sign-in rules", text: "Ask for a second step where it matters, and nowhere else." },
      ],
      news: [
        { title: "Sign-in rules", description: "Choose who needs a second step, and when.", date: "November 2026", color: "primary" as const },
        { title: "Guests", description: "Let people from other schools in, on your terms.", date: "October 2026" },
        { title: "Bulk actions", description: "Reset passwords or give licences to many people at once.", date: "September 2026" },
      ],
    }),
    template: `
      <div class="flex min-h-dvh flex-col bg-background text-ink">
        <PageHero
          headline="Keston Admin"
          title="Run your school's accounts in one place"
          description="Add staff and students, give them the apps they need, and keep every account safe, from one screen."
        >
          <template #actions>
            <Button size="lg" variant="primary">Get started</Button>
            <Button size="lg" variant="ghost">See how it works <template #trailing><ArrowRight /></template></Button>
          </template>
        </PageHero>

        <PageSection headline="Features" title="Built for schools" description="Everything you need to look after accounts, and nothing you don't." background="surface" padding="lg">
          <div class="grid gap-6 md:grid-cols-3">
            <Card v-for="f in features" :key="f.title">
              <component :is="f.icon" class="size-6 text-accent-fg" aria-hidden="true" />
              <div class="flex flex-col gap-1">
                <h3 class="font-bold">{{ f.title }}</h3>
                <p class="text-sm text-ink/65">{{ f.text }}</p>
              </div>
            </Card>
          </div>
        </PageSection>

        <PageSection title="What's new" width="narrow" padding="lg">
          <Timeline :items="news" />
        </PageSection>

        <PageSection title="Ready when you are" description="Set up your school in an afternoon. We'll help you move everyone over." align="center" background="muted" padding="lg">
          <template #actions>
            <Button size="lg" variant="primary">Get started</Button>
            <Button size="lg">Talk to us</Button>
          </template>
        </PageSection>

        <Footer app-name="Keston Admin" class="mt-auto" />
      </div>`,
  }),
};

type UserRow = { id: number; name: string; email: string; role: string };

// What each app puts in its own CSS. Here on <html> for the story only.
const accents: Record<string, Record<string, string> | undefined> = {
  keston: undefined,
  id: { accent: "light-dark(#2448ff, #3a5cff)", contrast: "#ffffff", fg: "light-dark(#2448ff, #8fa3ff)" },
  admin: { accent: "light-dark(#6b3fe0, #7650ea)", contrast: "#ffffff", fg: "light-dark(#6b3fe0, #b7a0ff)" },
  design: { accent: "#e0a800", contrast: "#050505", fg: "light-dark(#8a6500, #e0a800)" },
};
const accentVars = ["--color-accent", "--color-accent-contrast", "--color-accent-fg", "--color-focus"];
function useAccent(app: () => string) {
  const root = document.documentElement.style;
  const clear = () => accentVars.forEach((v) => root.removeProperty(v));
  watchEffect(() => {
    clear();
    const a = accents[app()];
    if (!a) return;
    root.setProperty("--color-accent", a.accent!);
    root.setProperty("--color-accent-contrast", a.contrast!);
    root.setProperty("--color-accent-fg", a.fg!);
    root.setProperty("--color-focus", a.fg!);
  });
  onUnmounted(clear);
}

/** An app page: a PageHeader, a Table, a Timeline and an EmptyState, each its own section. */
export const AppPage: Story = {
  args: { app: "admin" },
  argTypes: { app: { options: ["keston", "id", "admin", "design"], control: { type: "inline-radio" } } },
  render: (args) => ({
    components: { AppShell, PageSection, PageHeader, Card, Table, Timeline, EmptyState, Button, Badge, Tabs },
    setup: () => {
      useAccent(() => args.app);
      const columns: TableColumn<UserRow>[] = [
        { key: "name", label: "Name", rowHeader: true },
        { key: "email", label: "Email" },
        { key: "role", label: "Role" },
      ];
      const rows: UserRow[] = [
        { id: 1, name: "Sam Patel", email: "sam.patel@school.org", role: "Global admin" },
        { id: 2, name: "Jo Bloggs", email: "jo.bloggs@school.org", role: "User" },
        { id: 3, name: "Alex Smith", email: "alex.smith@school.org", role: "User" },
      ];
      const activity = [
        { title: "Jo Bloggs signed in", date: ago(4), icon: LogIn },
        { title: "Alex Smith was added", description: "By Sam Patel", date: ago(90), icon: UserPlus, color: "green" as const },
        { title: "Password reset", description: "For Jo Bloggs, by Sam Patel", date: ago(60 * 20), icon: ShieldAlert, color: "yellow" as const },
      ];
      const items = [
        { label: "Overview", icon: House, to: "#" },
        { label: "Users", icon: Users, to: "#", active: true },
        { label: "Groups", icon: UsersRound, to: "#" },
        { label: "Apps", icon: AppWindow, to: "#" },
      ];
      return { args, columns, rows, activity, items, UsersRound };
    },
    template: `
      <AppShell title="Keston Admin" :launcher="{ current: 'admin' }" :items="items" :user="{ name: 'Sam Patel', email: 'sam.patel@school.org' }" :footer="{ appName: 'Keston Admin' }">
        <PageSection padding="sm" width="full" as="div">
          <PageHeader title="Users" description="Everyone in Keston School.">
            <template #actions><Button variant="primary">Add users</Button></template>
          </PageHeader>
        </PageSection>
        <PageSection padding="sm" width="full" as="div">
          <Tabs :tabs="[{ value: 'all', label: 'All' }, { value: 'admins', label: 'Admins' }, { value: 'locked', label: 'Locked' }]" model-value="all" label="Show" />
        </PageSection>
        <PageSection padding="sm" width="full" as="div">
          <Card padding="none"><Table :columns="columns" :rows="rows" row-key="id" caption="Users" /></Card>
        </PageSection>
        <PageSection padding="sm" width="full" title="Recent activity" :heading-level="2">
          <template #actions><Button size="sm">See all</Button></template>
          <Card><Timeline :items="activity" /></Card>
        </PageSection>
        <PageSection padding="sm" width="full" title="Groups" :heading-level="2">
          <Card>
            <EmptyState :icon="UsersRound" title="No groups yet" description="Groups let you give apps and licences to many people at once.">
              <template #actions><Button variant="primary">New group</Button></template>
            </EmptyState>
          </Card>
        </PageSection>
      </AppShell>`,
  }),
};
