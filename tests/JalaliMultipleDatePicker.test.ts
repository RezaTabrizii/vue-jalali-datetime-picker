import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JalaliMultipleDatePicker } from "../src";
import { dayButton, freezeToday, lastEmitted, monthTitle } from "./helpers";

const mountPicker = (props: Record<string, unknown> = {}) => {
  const wrapper = mount(JalaliMultipleDatePicker, {
    props: {
      dates: [],
      "onUpdate:dates": (dates: string[] | null) => wrapper.setProps({ dates }),
      ...props,
    },
  });
  return wrapper;
};

beforeEach(freezeToday);
afterEach(() => vi.useRealTimers());

describe("JalaliMultipleDatePicker — multiple", () => {
  it("defaults to multiple mode and toggles days", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");

    await dayButton(wrapper, 5).trigger("click");
    await dayButton(wrapper, 2).trigger("click");
    await dayButton(wrapper, 9).trigger("click");
    await dayButton(wrapper, 5).trigger("click"); // toggle off

    expect(wrapper.findAll(".day-btn.selected").map((b) => b.text())).toEqual(["2", "9"]);

    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:dates")).toEqual(["2024-03-21", "2024-03-28"]);
    expect(wrapper.get("input").element.value).toBe("1403/01/02, 1403/01/09");
  });

  it("truncates the input to three dates", () => {
    const wrapper = mountPicker({ dates: ["2024-03-20", "2024-03-21", "2024-03-22", "2024-03-23"] });
    expect(wrapper.get("input").element.value).toBe("1403/01/01, 1403/01/02, 1403/01/03…");
  });

  it("reopens with the stored dates selected, on the earliest month", async () => {
    const wrapper = mountPicker({ dates: ["2024-05-01", "2024-04-01"] });
    await wrapper.get("input").trigger("click");

    expect(monthTitle(wrapper)).toBe("فروردین 1403");
    expect(dayButton(wrapper, 13).classes()).toContain("selected");
  });

  it("does not emit when nothing is selected", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");
    await wrapper.get(".confirm-btn").trigger("click");
    expect(wrapper.emitted("update:dates")).toBeUndefined();
  });

  it("emits ISO strings for format=datetime", async () => {
    const wrapper = mountPicker({ format: "datetime" });
    await wrapper.get("input").trigger("click");
    await dayButton(wrapper, 1).trigger("click");
    await wrapper.get(".confirm-btn").trigger("click");

    expect(lastEmitted(wrapper, "update:dates")).toEqual([new Date(2024, 2, 20).toISOString()]);
  });

  it("clears the value", async () => {
    const wrapper = mountPicker({ dates: ["2024-03-20"] });
    await wrapper.get(".clear-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:dates")).toEqual([]);
  });
});

describe("JalaliMultipleDatePicker — range", () => {
  it("emits every day between the two picks, in order", async () => {
    const wrapper = mountPicker({ type: "range" });
    await wrapper.get("input").trigger("click");

    await dayButton(wrapper, 10).trigger("click");
    await dayButton(wrapper, 7).trigger("click"); // picked backwards

    expect(wrapper.findAll(".day-btn.in-range")).toHaveLength(4);
    expect(wrapper.get(".header-date-display").text()).toBe("از سه‌شنبه 7 فروردین تا جمعه 10 فروردین");

    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:dates")).toEqual(["2024-03-26", "2024-03-27", "2024-03-28", "2024-03-29"]);
  });

  it("spans months", async () => {
    const wrapper = mountPicker({ type: "range" });
    await wrapper.get("input").trigger("click");

    await dayButton(wrapper, 30).trigger("click");
    await wrapper.findAll(".nav-btn")[1].trigger("click");
    await dayButton(wrapper, 2).trigger("click");
    await wrapper.get(".confirm-btn").trigger("click");

    // 30 Farvardin – 2 Ordibehesht 1403
    expect(lastEmitted(wrapper, "update:dates")).toEqual(["2024-04-18", "2024-04-19", "2024-04-20", "2024-04-21"]);
  });

  it("starts a new range on a third click", async () => {
    const wrapper = mountPicker({ type: "range" });
    await wrapper.get("input").trigger("click");

    await dayButton(wrapper, 3).trigger("click");
    await dayButton(wrapper, 6).trigger("click");
    await dayButton(wrapper, 20).trigger("click");

    expect(wrapper.findAll(".day-btn.selected").map((b) => b.text())).toEqual(["20"]);
    expect(wrapper.findAll(".day-btn.in-range")).toHaveLength(0);
  });

  it("reopens a stored range with its ends selected and resubmits it unchanged", async () => {
    const stored = ["2024-03-26", "2024-03-27", "2024-03-28", "2024-03-29"];
    const wrapper = mountPicker({ type: "range", dates: stored });
    await wrapper.get("input").trigger("click");

    expect(wrapper.findAll(".day-btn.selected").map((b) => b.text())).toEqual(["7", "10"]);
    expect(wrapper.findAll(".day-btn.in-range")).toHaveLength(4);

    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:dates")).toEqual(stored);
  });
});

describe("JalaliMultipleDatePicker — calendar switch", () => {
  it("picks a Gregorian range and shows it in Gregorian", async () => {
    const wrapper = mountPicker({ type: "range" });
    await wrapper.get("input").trigger("click");
    await wrapper.findAll(".calendar-switch-btn").find((b) => b.text() === "میلادی")!.trigger("click");
    expect(monthTitle(wrapper)).toBe("March 2024");

    await dayButton(wrapper, 30).trigger("click");
    await wrapper.findAll(".nav-btn")[1].trigger("click");
    await dayButton(wrapper, 2).trigger("click");
    expect(wrapper.get(".header-date-display").text()).toBe("Sat, Mar 30 – Tue, Apr 2");

    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:dates")).toEqual(["2024-03-30", "2024-03-31", "2024-04-01", "2024-04-02"]);
    expect(wrapper.get("input").element.value).toBe("2024/03/30, 2024/03/31, 2024/04/01…");
  });

  it("without a selection, moves to today's month or the month overlapping the view most", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");
    const switchTo = (label: string) =>
      wrapper.findAll(".calendar-switch-btn").find((b) => b.text() === label)!.trigger("click");

    await switchTo("میلادی");
    expect(monthTitle(wrapper)).toBe("March 2024"); // today, 20 March, was on screen

    await switchTo("شمسی");
    await wrapper.findAll(".nav-btn")[1].trigger("click"); // Ordibehesht 1403: 20 April – 20 May
    await switchTo("میلادی");
    expect(monthTitle(wrapper)).toBe("May 2024");
  });

  it("disables confirm until a day is picked", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");
    expect(wrapper.get(".confirm-btn").attributes("disabled")).toBeDefined();

    await dayButton(wrapper, 4).trigger("click");
    expect(wrapper.get(".confirm-btn").attributes("disabled")).toBeUndefined();
  });
});
