import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h } from "vue";
import { JalaliDateTimePicker } from "../src";
import { dayButton, freezeToday, lastEmitted, monthTitle } from "./helpers";

type Props = Record<string, unknown>;

const mountPicker = (props: Props = {}, options: Record<string, unknown> = {}) => {
  const wrapper = mount(JalaliDateTimePicker, {
    props: {
      date: null,
      "onUpdate:date": (date: string | null) => wrapper.setProps({ date }),
      ...props,
    },
    ...options,
  });
  return wrapper;
};

beforeEach(freezeToday);
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("JalaliDateTimePicker", () => {
  it("shows the model value as a Jalali date", () => {
    const wrapper = mountPicker({ date: "2024-03-20" });
    expect(wrapper.get("input").element.value).toBe("1403/01/01");
  });

  it("shows time when enableTime is set", () => {
    const wrapper = mountPicker({ date: new Date(2024, 2, 20, 9, 5).toISOString(), enableTime: true });
    expect(wrapper.get("input").element.value).toBe("09:05 - 1403/01/01");
  });

  it("shows nothing for an invalid model value", () => {
    const wrapper = mountPicker({ date: "garbage" });
    expect(wrapper.get("input").element.value).toBe("");
    expect(wrapper.find(".clear-btn").exists()).toBe(false);
  });

  it("puts class on the root, other attrs on the input, and links label to input", () => {
    const wrapper = mountPicker({}, { attrs: { label: "تاریخ تولد", id: "birth", class: "custom", placeholder: "انتخاب" } });

    const input = wrapper.get("input");
    expect(wrapper.classes()).toContain("custom");
    expect(input.classes()).not.toContain("custom");
    expect(input.attributes("id")).toBe("birth");
    expect(input.attributes("placeholder")).toBe("انتخاب");
    expect(input.attributes("label")).toBeUndefined();
    expect(wrapper.get("label").attributes("for")).toBe("birth");
  });

  it("generates an id linking label and input when none is given", () => {
    const wrapper = mountPicker({}, { attrs: { label: "تاریخ" } });
    const id = wrapper.get("input").attributes("id");
    expect(id).toBeTruthy();
    expect(wrapper.get("label").attributes("for")).toBe(id);
  });

  it("opens on today, selects a day and emits YYYY-MM-DD", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");

    expect(wrapper.find(".date-time-picker-wrapper").exists()).toBe(true);
    expect(monthTitle(wrapper)).toBe("فروردین 1403");
    expect(dayButton(wrapper, 1).classes()).toContain("selected");

    await dayButton(wrapper, 15).trigger("click");
    expect(wrapper.get(".header-date-display").text()).toBe("چهارشنبه 15 فروردین");

    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:date")).toBe("2024-04-03");
    expect(wrapper.find(".date-time-picker-wrapper").exists()).toBe(false);
    expect(wrapper.get("input").element.value).toBe("1403/01/15");
  });

  it("reopens on the month of the current value", async () => {
    const wrapper = mountPicker({ date: "2024-12-31" });
    await wrapper.get(".calendar-btn").trigger("click");

    expect(monthTitle(wrapper)).toBe("دی 1403");
    expect(dayButton(wrapper, 11).classes()).toContain("selected");
  });

  it("emits a UTC ISO string for format=datetime", async () => {
    const wrapper = mountPicker({ format: "datetime" });
    await wrapper.get("input").trigger("click");
    await dayButton(wrapper, 2).trigger("click");
    await wrapper.get(".confirm-btn").trigger("click");

    expect(lastEmitted(wrapper, "update:date")).toBe(new Date(2024, 2, 21).toISOString());
  });

  it("picks date then time with enableTime", async () => {
    const wrapper = mountPicker({ enableTime: true });
    await wrapper.get("input").trigger("click");
    await dayButton(wrapper, 3).trigger("click");
    await wrapper.get(".time-btn").trigger("click");

    const [hour, minute] = wrapper.findAll(".custom-select");
    await hour.trigger("click");
    await hour.findAll("li").find((li) => li.text() === "14")!.trigger("click");
    await minute.trigger("click");
    await minute.findAll("li").find((li) => li.text() === "05")!.trigger("click");
    expect(wrapper.get(".digital-clock").text()).toBe("14:05");

    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:date")).toBe(new Date(2024, 2, 22, 14, 5).toISOString());
    expect(wrapper.get("input").element.value).toBe("14:05 - 1403/01/03");
  });

  it("returns only the date for enableTime with format=date", async () => {
    const wrapper = mountPicker({ enableTime: true, format: "date" });
    await wrapper.get("input").trigger("click");
    await wrapper.get(".time-btn").trigger("click");
    await wrapper.get(".confirm-btn").trigger("click");

    expect(lastEmitted(wrapper, "update:date")).toBe("2024-03-20");
  });

  it("clears the value", async () => {
    const wrapper = mountPicker({ date: "2024-03-20" });
    await wrapper.get(".clear-btn").trigger("click");

    expect(lastEmitted(wrapper, "update:date")).toBeNull();
    expect(wrapper.get("input").element.value).toBe("");
  });

  it("navigates months across the year boundary", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");

    const [previous, next] = wrapper.findAll(".nav-btn");
    await previous.trigger("click");
    expect(monthTitle(wrapper)).toBe("اسفند 1402");
    expect(wrapper.findAll(".day-btn")).toHaveLength(29);

    await next.trigger("click");
    await next.trigger("click");
    expect(monthTitle(wrapper)).toBe("اردیبهشت 1403");
  });

  it("changes year and month from the month/year picker", async () => {
    const wrapper = mountPicker();
    await wrapper.get("input").trigger("click");
    await wrapper.get(".month-year-btn").trigger("click");

    const yearInput = wrapper.get(".year-input");
    await yearInput.setValue("");
    expect(monthTitle(wrapper)).toBe("فروردین 1403");

    await yearInput.setValue("1399");
    await wrapper.findAll(".month-btn").find((b) => b.text() === "مهر")!.trigger("click");

    expect(wrapper.find(".month-year-picker").exists()).toBe(false);
    expect(monthTitle(wrapper)).toBe("مهر 1399");
  });

  it("applies theme values as CSS variables", async () => {
    const wrapper = mountPicker({ theme: { primary: "#3b82f6", inputBorderRadius: "8px" } });
    const style = wrapper.attributes("style");
    expect(style).toContain("--dtp-primary: #3b82f6");
    expect(style).toContain("--dtpi-border-radius: 8px");

    await wrapper.get("input").trigger("click");
    expect(wrapper.get(".date-time-picker-wrapper").attributes("style")).toContain("--dtp-primary: #3b82f6");
  });

  it("teleports the dialog when teleportTo is set", async () => {
    const wrapper = mountPicker({ teleportTo: "body" }, { attachTo: document.body });
    await wrapper.get("input").trigger("click");

    const dialog = document.body.querySelector(".date-time-picker-wrapper");
    expect(dialog).not.toBeNull();
    expect(wrapper.element.contains(dialog)).toBe(false);
    wrapper.unmount();
  });

  it("exposes the documented slot props on #input", async () => {
    const slot = vi.fn((props: Record<string, any>) =>
      h("button", { class: "custom-open", onClick: () => props.setShowCalender(true) }, props.formattedDate)
    );
    const wrapper = mountPicker({ date: "2024-03-20" }, { attrs: { label: "x" }, slots: { input: slot } });

    expect(Object.keys(slot.mock.calls[0][0])).toEqual(
      expect.arrayContaining(["label", "elementId", "formattedDate", "showCalender", "setShowCalender", "clearDate"])
    );
    expect(wrapper.get(".custom-open").text()).toBe("1403/01/01");

    await wrapper.get(".custom-open").trigger("click");
    expect(wrapper.find(".date-time-picker-wrapper").exists()).toBe(true);
  });
});

describe("JalaliDateTimePicker — calendar switch", () => {
  const switchTo = (wrapper: ReturnType<typeof mountPicker>, label: string) =>
    wrapper.findAll(".calendar-switch-btn").find((b) => b.text() === label)!.trigger("click");

  it("switches to Gregorian, keeping the selection and writing a Gregorian value", async () => {
    const wrapper = mountPicker({ date: "2024-04-03" });
    await wrapper.get("input").trigger("click");
    expect(monthTitle(wrapper)).toBe("فروردین 1403");

    await switchTo(wrapper, "میلادی");
    expect(lastEmitted(wrapper, "update:calendar")).toBe("gregorian");
    // The view follows the selection (15 Farvardin = 3 April) into the Gregorian calendar.
    expect(monthTitle(wrapper)).toBe("April 2024");
    expect(wrapper.findAll(".day-btn")).toHaveLength(30);
    expect(dayButton(wrapper, 3).classes()).toContain("selected");
    expect(wrapper.get(".header-date-display").text()).toBe("Wed, Apr 3");

    await dayButton(wrapper, 25).trigger("click");
    await wrapper.get(".confirm-btn").trigger("click");
    expect(lastEmitted(wrapper, "update:date")).toBe("2024-04-25");
    expect(wrapper.get("input").element.value).toBe("2024/04/25");
  });

  it("switches back to Jalali through the calendar prop", async () => {
    const wrapper = mountPicker({ calendar: "gregorian" });
    await wrapper.get("input").trigger("click");
    // Opening selects today: 20 March 2024.
    expect(monthTitle(wrapper)).toBe("March 2024");

    await wrapper.findAll(".nav-btn")[1].trigger("click"); // April 2024
    await dayButton(wrapper, 10).trigger("click");
    await wrapper.setProps({ calendar: "jalali" });
    expect(monthTitle(wrapper)).toBe("فروردین 1403");
    expect(dayButton(wrapper, 22).classes()).toContain("selected");
  });

  it("follows the calendar prop and lists Gregorian months in the month picker", async () => {
    const wrapper = mountPicker({ date: "2024-03-20", calendar: "gregorian" });
    expect(wrapper.get("input").element.value).toBe("2024/03/20");

    await wrapper.get("input").trigger("click");
    await wrapper.get(".month-year-btn").trigger("click");
    const months = wrapper.findAll(".month-btn");
    expect(months[0].text()).toBe("January");
    expect(wrapper.get(".month-btn.selected").text()).toBe("March");
  });

  it("shows the Gregorian dialog in English and LTR, keeping the switch Persian and RTL", async () => {
    const wrapper = mountPicker({ enableTime: true });
    await wrapper.get("input").trigger("click");
    const dialog = () => wrapper.get(".date-time-picker-wrapper");
    expect(dialog().attributes("dir")).toBe("rtl");

    await wrapper.findAll(".calendar-switch-btn").find((b) => b.text() === "میلادی")!.trigger("click");
    expect(dialog().attributes("dir")).toBe("ltr");
    expect(wrapper.get(".calendar-switch").attributes("dir")).toBe("rtl");
    expect(wrapper.findAll(".calendar-switch-btn").map((b) => b.text())).toEqual(["شمسی", "میلادی"]);
    expect(wrapper.findAll(".calendar-weekdays span").map((s) => s.text())).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
    expect(wrapper.get(".now-btn").text()).toBe("Today");
    expect(wrapper.get(".nav-btn").attributes("aria-label")).toBe("Previous month");

    await wrapper.get(".time-btn").trigger("click");
    expect(wrapper.findAll(".time-selector label").map((l) => l.text())).toEqual(["Hour", "Minute"]);
    expect(wrapper.get(".back-btn").text()).toBe("Back");
    expect(wrapper.get(".confirm-btn").text()).toBe("Confirm");
  });

  it("uses a one-way calendar prop as the starting calendar and still lets the user switch", async () => {
    const wrapper = mountPicker({ calendar: "gregorian" }); // no onUpdate:calendar listener
    await wrapper.get("input").trigger("click");
    expect(monthTitle(wrapper)).toBe("March 2024");

    await wrapper.findAll(".calendar-switch-btn").find((b) => b.text() === "شمسی")!.trigger("click");
    expect(monthTitle(wrapper)).toBe("فروردین 1403");
  });

  it("hides the switch with hideCalendarSwitch", async () => {
    const wrapper = mountPicker({ hideCalendarSwitch: true });
    await wrapper.get("input").trigger("click");
    expect(wrapper.find(".calendar-switch").exists()).toBe(false);
  });
});
