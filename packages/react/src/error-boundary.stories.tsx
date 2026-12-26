import { errorDetails } from "@lisa-ui/utils/errors";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import { Button } from "./button.tsx";
import { ErrorBoundary, ErrorMessage } from "./error-boundary.tsx";
import { Panel } from "./panel.tsx";

const meta = {
  title: "Display/ErrorBoundary",
  component: ErrorBoundary,
  // It breaks on purpose: there is nothing to set.
  parameters: { controls: { disable: true } },
  args: { children: null, onError: fn() },
} satisfies Meta<typeof ErrorBoundary>;
export default meta;
type Story = StoryObj<typeof meta>;

const Chart = ({ broken }: { broken: boolean }) => {
  if (broken) throw new Error("The chart has no numbers");
  return <p>Sales went up in June.</p>;
};

/** One part breaks, and what is around it goes on working. */
export const OnePart: Story = {
  render: ({ onError }) => {
    const [broken, setBroken] = useState(false);
    const [count, setCount] = useState(0);
    return (
      <div className="grid gap-4 @xl:grid-cols-2">
        <Panel title="Sales">
          <ErrorBoundary {...(onError && { onError })}>
            <Chart broken={broken} />
          </ErrorBoundary>
        </Panel>
        <Panel title="Beside it">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setBroken(!broken)}>
              {broken ? "Repair the chart" : "Break the chart"}
            </Button>
            <Button onClick={() => setCount(count + 1)}>Pressed {count} times</Button>
          </div>
        </Panel>
      </div>
    );
  },
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Break the chart" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("This part stopped working");
    await expect(args.onError).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "Pressed 0 times" }));
    await expect(canvas.getByRole("button", { name: "Pressed 1 times" })).toBeVisible();
    // Still broken, so it says so again.
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(canvas.getByRole("alert")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Repair the chart" }));
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(canvas.getByText("Sales went up in June.")).toBeVisible();
  },
};
/** Another page draws by itself, and one that is broken as well doesn't go round in circles. */
export const DrawsAgain: Story = {
  render: () => {
    const [page, setPage] = useState("Offers");
    return (
      <div className="grid gap-4">
        <div className="flex gap-2">
          {["Offers", "Orders", "Invoices"].map((name) => (
            <Button key={name} onClick={() => setPage(name)}>
              {name}
            </Button>
          ))}
        </div>
        <ErrorBoundary
          resetKey={page}
          fallback={({ retry }) => (
            <ErrorMessage title={`${page} stopped working`} onRetry={retry} />
          )}
        >
          <Chart broken={page !== "Invoices"} />
        </ErrorBoundary>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Offers stopped working");
    await userEvent.click(canvas.getByRole("button", { name: "Orders" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("Orders stopped working");
    await userEvent.click(canvas.getByRole("button", { name: "Invoices" }));
    await expect(canvas.getByText("Sales went up in June.")).toBeVisible();
  },
};
/** Folded away, and only there because the app gives them. */
export const WithDetails: Story = {
  render: () => (
    <ErrorBoundary
      fallback={({ error, retry }) => (
        <ErrorMessage
          level={1}
          title="This page stopped working"
          onRetry={retry}
          actions={<Button>Go to Today</Button>}
          details={errorDetails(error)}
        >
          What was saved is safe. Try again, or go on with something else and come back later.
        </ErrorMessage>
      )}
    >
      <Chart broken />
    </ErrorBoundary>
  ),
  play: async ({ canvas, userEvent }) => {
    const details = canvas.getByText(/The chart has no numbers/);
    await expect(details).not.toBeVisible();
    await userEvent.click(canvas.getByText("Technical details"));
    await expect(details).toBeVisible();
  },
};
