import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { StatCard } from "@/components/StatCard";

describe("StatCard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the label and value", () => {
    render(<StatCard label="Focus time" value="3h 20m" />);
    expect(screen.getByText("Focus time")).toBeInTheDocument();
    expect(screen.getByText("3h 20m")).toBeInTheDocument();
  });

  it("renders the optional hint", () => {
    render(<StatCard label="Sessions" value={6} hint="2 today" />);
    expect(screen.getByText("2 today")).toBeInTheDocument();
  });

  it("renders an icon node when one is provided", () => {
    const { container } = render(
      <StatCard label="Open" value={2} tone="warning" icon={<span data-testid="icon">!</span>} />,
    );
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(container.querySelector("span")).not.toBeNull();
  });
});

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe("StatCard in router context", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders without crashing inside a MemoryRouter", () => {
    renderWithRouter(<StatCard label="Done" value={5} />);
    expect(screen.getByText("Done")).toBeInTheDocument();
  });
});
