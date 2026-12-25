import assert from "node:assert/strict";
import test from "node:test";
import { MAP_LINKS, MAP_STOPS, PIPELINE_LINKS, PIPELINE_STAGES, ROUTE_STOPS, WAVES } from "../../src/content/figures.ts";
import { DAYS } from "../../src/content/japan-2023.ts";

test("the waves are the plan's, and add up to 213", () => {
  assert.deepEqual(WAVES, [["Non-production", 10], ["Low risk", 60], ["Business apps", 95], ["Critical", 40], ["Exceptions", 8]]);
  assert.equal(WAVES.reduce((sum, [, n]) => sum + n, 0), 213);
});

test("Jenkins leads to both the clean tables and Power Automate, and both lead to Power BI", () => {
  for (const link of [["Jenkins and DBT", "Redshift, clean"], ["Jenkins and DBT", "Power Automate"], ["Redshift, clean", "Power BI"], ["Power Automate", "Power BI"]])
    assert.ok(PIPELINE_LINKS.some(([a, b]) => a === link[0] && b === link[1]), link.join(" to "));
});

test("the pipeline has nine stages, and every link joins two of them", () => {
  assert.equal(PIPELINE_STAGES.length, 9);
  for (const name of PIPELINE_LINKS.flat()) assert.ok(PIPELINE_STAGES.some((stage) => stage.name === name), name);
});

test("the small route names only places in the day list, and the full map keeps every stop", () => {
  const places = new Set(DAYS.map(([, place]) => place));
  assert.deepEqual(new Set(ROUTE_STOPS.map((s) => s.name)), places);
  assert.deepEqual(MAP_STOPS.map((s) => s.name).sort(), ["?", "?", "Hakone", "Kanazawa", "Kyoto", "Nara", "Nikko", "Osaka", "Tokyo"]);
});

test("every stop on the full map is on its route", () => {
  assert.deepEqual([...new Set(MAP_LINKS.flat())].sort(), MAP_STOPS.map((_, i) => i));
});
