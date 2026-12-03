import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { Bell, Building2, ChevronRight } from "@lucide/vue";
import { ref } from "vue";
import Button from "../Button/Button.vue";
import Header, { type HeaderUser } from "./Header.vue";
import ThemeSwitcher from "../ThemeSwitcher/ThemeSwitcher.vue";
import AppLauncher from "../AppLauncher/AppLauncher.vue";
import idMark from "../AppLauncher/icons/id.svg";

const user: HeaderUser = {
  name: "Ben Smith",
  email: "ben.smith@keston.school",
  organisation: "The Keston School",
};

const meta = {
  title: "Components/Layout/Header",
  component: Header,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: {
    title: "Keston Admissions",
    menu: true,
    sticky: true,
    user,
    signIn: true,
  },
  render: (args) => ({
    components: { Header, Button, Bell },
    setup() {
      const last = ref("");
      return { args, last };
    },
    template: `
      <div>
        <Header
          v-bind="args"
          @account-settings="last = 'account-settings'"
          @switch-account="last = 'switch-account'"
          @log-out="last = 'log-out'"
          @sign-in="last = 'sign-in'"
        >
          <template #trailing>
            <Button variant="ghost" square aria-label="Notifications"><Bell /></Button>
          </template>
        </Header>
        <p class="p-4 text-sm text-ink/65">Last event: {{ last || "none" }}</p>
      </div>`,
  }),
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Playground: use the controls below. The avatar on the right opens the
 * account menu; its actions emit account-settings, switch-account and log-out.
 */
export const Default: Story = {};

/** A picture instead of initials. */
export const WithAvatar: Story = {
  args: {
    user: { ...user, avatar: "https://i.pravatar.cc/96?img=12" },
  },
};

/** Signed out: a Sign in button (emits sign-in) in place of the account menu. */
export const SignedOut: Story = {
  args: { user: undefined },
};

/** Only some account actions, e.g. an app where people can't switch account. */
export const FewerActions: Story = {
  args: { userActions: ["account-settings", "log-out"] },
};

/** Extra content in the account menu with the account-menu slot, above the actions. */
export const CustomUserMenu: Story = {
  render: (args) => ({
    components: { Header, Button, Building2 },
    setup: () => ({ args }),
    template: `
      <Header v-bind="args">
        <template #account-menu="{ close }">
          <div class="flex flex-col gap-1 border-t border-ink/10 p-2">
            <p class="px-3 pt-1 text-xs font-bold text-ink/65 uppercase">Switch school</p>
            <Button variant="ghost" class="w-full justify-start px-3" @click="close">
              <template #leading><Building2 /></template>Keston Prep
            </Button>
            <Button variant="ghost" class="w-full justify-start px-3" @click="close">
              <template #leading><Building2 /></template>Keston Sixth Form
            </Button>
          </div>
        </template>
      </Header>`,
  }),
};

/**
 * Light / Dark / Match device in the account menu: ThemeSwitcher in the
 * account-menu slot, in a row with the menu's divider and padding.
 */
export const WithThemeSwitcher: Story = {
  render: (args) => ({
    components: { Header, ThemeSwitcher },
    setup: () => ({ args }),
    template: `
      <Header v-bind="args">
        <template #account-menu>
          <div class="border-t border-ink/10 px-4 py-3">
            <ThemeSwitcher />
          </div>
        </template>
      </Header>`,
  }),
};

/**
 * The organisation slot replaces the organisation heading at the top of the
 * account menu, e.g. with a row that switches organisation. A divider sits
 * under it.
 */
export const OrganisationSwitcher: Story = {
  render: (args) => ({
    components: { Header, Building2, ChevronRight },
    setup: () => ({ args }),
    template: `
      <Header v-bind="args">
        <template #organisation="{ close }">
          <button
            type="button"
            class="flex w-full items-center gap-2 px-4 py-3 text-left text-sm hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
            @click="close"
          >
            <Building2 class="size-4 shrink-0" aria-hidden="true" />
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate font-bold">The Keston School</span>
              <span class="text-xs text-ink/65">Switch organisation</span>
            </span>
            <ChevronRight class="size-4 shrink-0" aria-hidden="true" />
          </button>
        </template>
      </Header>`,
  }),
};

/** The whole account area replaced with the account slot. */
export const CustomUser: Story = {
  render: (args) => ({
    components: { Header, Button },
    setup: () => ({ args }),
    template: `
      <Header v-bind="args">
        <template #account><Button size="sm">Help</Button></template>
      </Header>`,
  }),
};

/**
 * titleTo: the app's name links to its dashboard. It looks the same, with a
 * ghost button's hover background and the focus ring. Pass your router's
 * link as `linkComponent` (it gets `to`); without one it's a plain `<a href>`.
 */
export const TitleLink: Story = {
  args: { titleTo: "#dashboard" },
};

/** Just the title: no menu button, actions or account menu. */
export const TitleOnly: Story = {
  args: { menu: false, user: undefined, signIn: false },
  render: (args) => ({
    components: { Header },
    setup: () => ({ args }),
    template: `<Header v-bind="args" />`,
  }),
};

/** Content in the middle slot (here, breadcrumbs) fills the space between the title and the actions. */
export const WithMiddle: Story = {
  render: (args) => ({
    components: { Header, Button, Bell, ChevronRight },
    setup: () => ({ args }),
    template: `
      <Header v-bind="args">
        <nav aria-label="Breadcrumb" class="ml-2 hidden items-center gap-1 text-sm text-ink/65 sm:flex [&_svg]:size-4">
          <ChevronRight aria-hidden="true" />
          <a href="#" class="hover:underline">Students</a>
          <ChevronRight aria-hidden="true" />
          <span aria-current="page" class="text-ink">Ben Smith</span>
        </nav>
        <template #trailing>
          <Button variant="ghost" square aria-label="Notifications"><Bell /></Button>
          <Button size="sm" variant="primary">New student</Button>
        </template>
      </Header>`,
  }),
};

// A made-up app icon (a rounded square with a K) and lockup, as data URLs.
const sampleIcon =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#023750"/><path d="M8 6v12M8 12l7-6M10.5 10l5 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  );
const sampleLockup =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 24"><rect width="24" height="24" rx="6" fill="#023750"/><path d="M8 6v12M8 12l7-6M10.5 10l5 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text x="32" y="18" font-family="Lato, sans-serif" font-weight="700" font-size="16" fill="#023750">Admissions</text></svg>',
  );

/**
 * logo: the app's icon before its name, sized to the text and inside the
 * title link (hover it). Pass `{ light, dark }` for a dark-mode version.
 */
export const WithLogo: Story = {
  args: { logo: sampleIcon, titleTo: "#home" },
};

/**
 * A Keston app's header: its coloured mark beside its name (in colour in dark
 * mode too), and the app launcher at the start. Switch the theme in the
 * toolbar to see it on dark.
 */
export const KestonApp: Story = {
  args: { title: "Keston ID", logo: idMark, titleTo: "#home" },
  render: (args) => ({
    components: { Header, AppLauncher },
    setup: () => ({ args }),
    template: `<Header v-bind="args"><template #start><AppLauncher current="id" align="start" class="-ml-2.5" /></template></Header>`,
  }),
};

/**
 * lockup: icon and name in one image, in place of the title text. Its alt
 * text is the title.
 */
export const WithLockup: Story = {
  args: { lockup: sampleLockup, titleTo: "#home" },
};

const sampleOrgLogo = (colour: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 24"><path d="M12 1 2 5v7c0 6 4.5 9.5 10 11 5.5-1.5 10-5 10-11V5Z" fill="${colour}"/><text x="30" y="17" font-family="Georgia, serif" font-weight="700" font-size="15" fill="${colour}">The Keston School</text></svg>`,
  );

/**
 * organisationLogo: the organisation's logo at the top of the account menu
 * (open it) instead of its name. Pass `{ light, dark }` for a dark-mode
 * version; its alt text is the organisation's name.
 */
export const WithOrganisationLogo: Story = {
  args: {
    user: {
      ...user,
      organisationLogo: { light: sampleOrgLogo("#023750"), dark: sampleOrgLogo("#ffffff") },
    },
  },
};

/** Stays at the top while the page scrolls (the default). Scroll the box below. */
export const Sticky: Story = {
  render: (args) => ({
    components: { Header },
    setup: () => ({ args }),
    template: `
      <div class="h-96 overflow-y-auto bg-background">
        <Header v-bind="args" />
        <div class="flex flex-col gap-3 p-4">
          <p v-for="n in 30" :key="n" class="text-sm text-ink/65">Row {{ n }}</p>
        </div>
      </div>`,
  }),
};
