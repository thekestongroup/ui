import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect, userEvent, within } from "storybook/test";
import { defineComponent, h, ref } from "vue";
import { Ellipsis, Inbox } from "@lucide/vue";
import Badge from "../Badge/Badge.vue";
import Button from "../Button/Button.vue";
import Card from "../Card/Card.vue";
import EmptyState from "../EmptyState/EmptyState.vue";
import Table, { type TableProps } from "./Table.vue";
import { moveItem, type TableColumn, type TableSort } from "./table";

type Applicant = {
  id: number;
  name: string;
  year: string;
  applied: Date;
  score: number | null;
  status: "Offered" | "Interview" | "Waiting list" | "Declined";
};

const statusColors = { Offered: "green", Interview: "blue", "Waiting list": "yellow", Declined: "basic" } as const;

const applicants: Applicant[] = [
  { id: 1, name: "Amelia Clarke", year: "Year 7", applied: new Date(2026, 9, 3), score: 87, status: "Offered" },
  { id: 2, name: "Noah Patel", year: "Year 9", applied: new Date(2026, 9, 12), score: 74, status: "Interview" },
  { id: 3, name: "Isla Hughes", year: "Year 12", applied: new Date(2026, 8, 28), score: null, status: "Waiting list" },
  { id: 4, name: "Leo Okafor", year: "Year 7", applied: new Date(2026, 9, 19), score: 91, status: "Offered" },
  { id: 5, name: "Freya Lewis", year: "Year 10", applied: new Date(2026, 9, 7), score: 62, status: "Declined" },
  { id: 6, name: "Arjun Shah", year: "Year 8", applied: new Date(2026, 9, 21), score: 79, status: "Interview" },
];

const columns: TableColumn<Applicant>[] = [
  { key: "name", label: "Applicant", sortable: true, rowHeader: true },
  { key: "year", label: "Year group", sortable: true },
  { key: "applied", label: "Applied", sortable: true },
  { key: "score", label: "Score", sortable: true, align: "end" },
  { key: "status", label: "Status", sortable: true },
  { key: "actions", label: "Actions", hideLabel: true, align: "end" },
];

// Stands in for RouterLink: renders an <a> for `to` and reports the click
// instead of navigating, so the stories show where a row would go.
const opened = ref("");
const FakeRouterLink = defineComponent({
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () =>
      h("a", { href: props.to, onClick: (e: MouseEvent) => (e.preventDefault(), (opened.value = props.to)) }, slots.default?.());
  },
});

const date = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const meta = {
  title: "Components/Data/Table",
  // A generic component, which Meta<typeof Table> can't describe, so the args are typed by its props.
  component: Table as any,
  tags: ["autodocs"],
  parameters: { backgrounds: { disable: true } },
  argTypes: { size: { options: ["md", "sm"], control: { type: "inline-radio" } } },
  args: {
    columns: columns as TableColumn[],
    rows: applicants,
    rowKey: "id",
    caption: "Applications for September 2027",
    size: "md",
    loading: false,
    stickyHeader: false,
    showCaption: false,
  },
  decorators: [() => ({ template: '<div class="bg-background p-6"><story /></div>' })],
  render: (args) => ({
    components: { Table, Card, Badge, Button, Ellipsis },
    setup: () => ({ args, statusColors, date }),
    template: `
      <Card padding="none">
        <Table v-bind="args">
          <template #cell-applied="{ value }">{{ date(value) }}</template>
          <template #cell-score="{ value }">{{ value ?? '—' }}</template>
          <template #cell-status="{ value }"><Badge size="sm" :color="statusColors[value]">{{ value }}</Badge></template>
          <template #cell-actions="{ row }">
            <Button variant="ghost" size="sm" square :aria-label="'More for ' + row.name"><Ellipsis /></Button>
          </template>
        </Table>
      </Card>`,
  }),
} satisfies Meta<TableProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Playground. Click a heading to sort: ascending, descending, then back to the original order. */
export const Default: Story = {};

/** Plain text cells, no slots: the simplest table. */
export const Simple: Story = {
  args: {
    columns: [
      { key: "name", label: "Class", rowHeader: true },
      { key: "teacher", label: "Teacher" },
      { key: "room", label: "Room" },
      { key: "students", label: "Students", align: "end" },
    ],
    rows: [
      { name: "8Y/En1", teacher: "Ms Rahman", room: "E12", students: 28 },
      { name: "8Y/En2", teacher: "Mr Blissett", room: "E14", students: 27 },
      { name: "8Y/Ma1", teacher: "Mrs Okoro", room: "M3", students: 30 },
    ],
    rowKey: "name",
    caption: "Year 8 classes",
  },
  render: (args) => ({
    components: { Table, Card },
    setup: () => ({ args }),
    template: `<Card padding="none"><Table v-bind="args" /></Card>`,
  }),
};

/** In a titled Card: the card names the section, the caption names the table. */
export const InCard: Story = {
  render: (args) => ({
    components: { Table, Card, Badge, Button },
    setup: () => ({ args, statusColors, date }),
    template: `
      <Card title="Applications" description="6 for September 2027" padding="none" :ui="{ header: 'px-4 pt-4 sm:px-6 sm:pt-6' }">
        <template #actions><Button size="sm">Export</Button></template>
        <Table v-bind="args" :columns="args.columns.slice(0, 5)">
          <template #cell-applied="{ value }">{{ date(value) }}</template>
          <template #cell-score="{ value }">{{ value ?? '—' }}</template>
          <template #cell-status="{ value }"><Badge size="sm" :color="statusColors[value]">{{ value }}</Badge></template>
        </Table>
      </Card>`,
  }),
};

/** size="sm": 8px above and below each cell, for dense tables. */
export const Small: Story = { args: { size: "sm" } };

/** A footer row for totals, in a `<tfoot>`. */
export const WithTotals: Story = {
  args: {
    columns: [
      { key: "item", label: "Item", rowHeader: true },
      { key: "qty", label: "Qty", align: "end" },
      { key: "amount", label: "Amount", align: "end" },
    ],
    rows: [
      { item: "Autumn term fees", qty: 1, amount: "£6,450.00" },
      { item: "Lunches", qty: 62, amount: "£186.00" },
      { item: "Geography trip", qty: 1, amount: "£45.00" },
    ],
    rowKey: "item",
    caption: "Invoice INV-2027-0142",
  },
  render: (args) => ({
    components: { Table, Card },
    setup: () => ({ args }),
    template: `
      <Card padding="none" class="max-w-lg">
        <Table v-bind="args">
          <template #footer>
            <tr><th scope="row" class="text-left">Total</th><td></td><td class="text-right tabular-nums">£6,681.00</td></tr>
          </template>
        </Table>
      </Card>`,
  }),
};

/** A long table that scrolls inside a fixed height, keeping the header in view. */
export const StickyHeader: Story = {
  args: {
    stickyHeader: true,
    class: "max-h-72",
    rows: Array.from({ length: 24 }, (_, i) => ({ ...applicants[i % 6], id: i + 1 })),
  },
};

/** No rows yet: an EmptyState in the empty slot, with what to do next. */
export const Empty: Story = {
  args: { rows: [] },
  render: (args) => ({
    components: { Table, Card, Button, EmptyState },
    setup: () => ({ args, Inbox }),
    template: `
      <Card padding="none">
        <Table v-bind="args">
          <template #empty>
            <EmptyState
              size="sm"
              :icon="Inbox"
              title="No applications yet"
              description="Applications appear here as families send them."
              class="p-0"
            >
              <template #actions><Button size="sm">Share the application form</Button></template>
            </EmptyState>
          </template>
        </Table>
      </Card>`,
  }),
};

/** Loading with no rows shows a spinner; with rows (refreshing) dims them. */
export const Loading: Story = { args: { rows: [], loading: true } };

/** manualSort: the table only reports the sort, e.g. to fetch sorted rows from the server. */
export const ManualSort: Story = {
  render: (args) => ({
    components: { Table, Card },
    setup() {
      const sort = ref<TableSort | null>({ key: "name", direction: "asc" });
      return { args, sort, date };
    },
    template: `
      <div class="flex flex-col gap-3">
        <p class="text-sm">sort: <code>{{ JSON.stringify(sort) }}</code> (rows not re-ordered)</p>
        <Card padding="none">
          <Table v-bind="args" :columns="args.columns.slice(0, 4)" v-model:sort="sort" manual-sort>
            <template #cell-applied="{ value }">{{ date(value) }}</template>
          </Table>
        </Card>
      </div>`,
  }),
};

/**
 * rowLink: each row goes to the applicant's page. The name is a real link,
 * stretched over the row, so the row highlights on hover and a click anywhere
 * on it opens the page; Tab reaches the link (the ring goes round the row).
 * The ⋯ button in the actions column still works on its own. Pass your
 * router's link as `linkComponent` (here a stand-in that shows where it
 * would go); without one the links are plain `<a href>`.
 */
export const ClickableRows: Story = {
  args: {
    rowLink: (row) => `/applicants/${row.id}`,
    linkComponent: FakeRouterLink,
  },
  render: (args) => ({
    components: { Table, Card, Badge, Button, Ellipsis },
    setup() {
      const pressed = ref("");
      opened.value = "";
      return { args, statusColors, date, opened, pressed };
    },
    template: `
      <div class="flex flex-col gap-3">
        <Card padding="none">
          <Table v-bind="args">
            <template #cell-applied="{ value }">{{ date(value) }}</template>
            <template #cell-score="{ value }">{{ value ?? '—' }}</template>
            <template #cell-status="{ value }"><Badge size="sm" :color="statusColors[value]">{{ value }}</Badge></template>
            <template #cell-actions="{ row }">
              <Button variant="ghost" size="sm" square :aria-label="'More for ' + row.name" @click="pressed = 'More for ' + row.name"><Ellipsis /></Button>
            </template>
          </Table>
        </Card>
        <p class="text-sm">Opened: <code>{{ opened || 'none' }}</code> · Pressed: <code>{{ pressed || 'none' }}</code></p>
      </div>`,
  }),
};

/**
 * `@row-click`: do something in place rather than go to a page, e.g. open a
 * Slideover with the row's details. Like rowLink, a click anywhere on the row
 * counts, the row highlights on hover, and the name is a real button for
 * keyboard users. The ⋯ button still works on its own.
 */
export const RowClick: Story = {
  render: (args) => ({
    components: { Table, Card, Badge, Button, Ellipsis },
    setup() {
      const clicked = ref("");
      const pressed = ref("");
      const onRowClick = (row: Applicant) => (clicked.value = row.name);
      return { args, statusColors, date, clicked, pressed, onRowClick };
    },
    template: `
      <div class="flex flex-col gap-3">
        <Card padding="none">
          <Table v-bind="args" @row-click="onRowClick">
            <template #cell-applied="{ value }">{{ date(value) }}</template>
            <template #cell-score="{ value }">{{ value ?? '—' }}</template>
            <template #cell-status="{ value }"><Badge size="sm" :color="statusColors[value]">{{ value }}</Badge></template>
            <template #cell-actions="{ row }">
              <Button variant="ghost" size="sm" square :aria-label="'More for ' + row.name" @click="pressed = 'More for ' + row.name"><Ellipsis /></Button>
            </template>
          </Table>
        </Card>
        <p class="text-sm">Clicked: <code data-testid="clicked">{{ clicked || 'none' }}</code> · Pressed: <code data-testid="pressed">{{ pressed || 'none' }}</code></p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = applicants[0]!;
    // The name is a button: pressing it reports the row.
    await userEvent.click(canvas.getByRole("button", { name: first.name }));
    await expect(canvas.getByTestId("clicked")).toHaveTextContent(first.name);
    // A button in another cell does its own thing, not the row's.
    await userEvent.click(canvas.getByRole("button", { name: "More for " + applicants[1]!.name }));
    await expect(canvas.getByTestId("pressed")).toHaveTextContent(applicants[1]!.name);
    await expect(canvas.getByTestId("clicked")).toHaveTextContent(first.name);
  },
};

/** Rows whose rowLink returns undefined (here, declined applicants) aren't clickable. */
export const SomeRowsClickable: Story = {
  args: {
    rowLink: (row) => (row.status === "Declined" ? undefined : `/applicants/${row.id}`),
    linkComponent: FakeRouterLink,
    size: "sm",
  },
  render: ClickableRows.render,
};

/**
 * Ticking rows to act on several at once: `selectable` (here, everyone but
 * declined applicants), `v-model:selected` for the ticked rows' keys, and
 * `rowLabel` to name each box. Clicking anywhere in a checkbox's cell ticks
 * it, without opening the row.
 */
export const SelectableRows: Story = {
  args: {
    rowLink: (row) => `/applicants/${row.id}`,
    linkComponent: FakeRouterLink,
    selectable: (row) => row.status !== "Declined",
    rowLabel: (row) => `Select ${row.name}`,
  },
  render: (args) => ({
    components: { Table, Card, Badge },
    setup() {
      const selected = ref<(string | number)[]>([2]);
      opened.value = "";
      return { args, statusColors, date, opened, selected };
    },
    template: `
      <div class="flex flex-col gap-3">
        <Card padding="none">
          <Table v-bind="args" v-model:selected="selected">
            <template #cell-applied="{ value }">{{ date(value) }}</template>
            <template #cell-score="{ value }">{{ value ?? '—' }}</template>
            <template #cell-status="{ value }"><Badge size="sm" :color="statusColors[value]">{{ value }}</Badge></template>
          </Table>
        </Card>
        <p class="text-sm">Selected: <code>{{ selected.join(', ') || 'none' }}</code> · Opened: <code>{{ opened || 'none' }}</code></p>
      </div>`,
  }),
};

/**
 * Reorderable: a drag handle at the start of each row, for rules checked
 * first to last. Drag a handle, or focus it and press the up and down arrow
 * keys. The table reports `@reorder` (from, to) and `moveItem` does the move.
 * Keep "Move up" and "Move down" in each row's menu too.
 */
export const Reorderable: Story = {
  render: () => ({
    components: { Table, Card, Badge },
    setup() {
      type Rule = { id: string; name: string; applies: string; allow: boolean };
      const rules = ref<Rule[]>([
        { id: "1", name: "Contractors", applies: "Groups: Contractors", allow: false },
        { id: "2", name: "Managers and support", applies: "Groups: Managers, Support team", allow: true },
        { id: "3", name: "Office network", applies: "IP addresses: 203.0.113.0/24", allow: true },
      ]);
      const ruleColumns: TableColumn<Rule>[] = [
        { key: "name", label: "Rule", rowHeader: true },
        { key: "applies", label: "Applies to", nowrap: false },
        { key: "allow", label: "Then" },
      ];
      const reorder = (from: number, to: number) => (rules.value = moveItem(rules.value, from, to));
      return { rules, ruleColumns, reorder };
    },
    template: `
      <Card title="Rules" description="Checked in order: the first that matches someone decides." padding="none">
        <Table inset reorderable :columns="ruleColumns" :rows="rules" row-key="id" caption="Rules" @reorder="reorder">
          <template #cell-name="{ row, index }"><span class="text-ink/65">{{ index + 1 }}.</span> {{ row.name }}</template>
          <template #cell-allow="{ row }"><Badge size="sm" :color="row.allow ? 'green' : 'basic'">{{ row.allow ? 'Can edit' : "Can't edit" }}</Badge></template>
        </Table>
      </Card>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("button", { name: "Move row 1" });
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");
    const rows = canvas.getAllByRole("row");
    await expect(rows[2]).toHaveTextContent("Contractors");
  },
};
