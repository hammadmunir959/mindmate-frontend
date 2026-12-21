import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { Providers } from "../src/app/Providers";
import { LanguagePage } from "../src/features/settings/LanguagePage";
import { formatPkr, pktLocalInputToIso } from "../src/lib/pkt";

describe("PKT helpers and live language / RTL toggle", () => {
  it("converts local datetime input to explicit PKT (+05:00) offset", () => {
    expect(pktLocalInputToIso("2026-12-25T17:00")).toBe("2026-12-25T17:00:00+05:00");
    expect(formatPkr(3500)).toBe("PKR 3,500");
    expect(formatPkr(null)).toBe("Fee not listed");
  });

  it("switches to Roman Urdu and mirrors document direction to RTL", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Providers>
          <LanguagePage />
        </Providers>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: /roman urdu/i }));
    await user.click(screen.getByRole("button", { name: /right-to-left/i }));

    expect(document.documentElement.dir).toBe("rtl");
    expect(document.documentElement.lang).toBe("ur-Latn");
  });
});

