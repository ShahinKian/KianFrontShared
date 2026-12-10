import test from "node:test";import assert from "node:assert/strict";import {buttonClasses,safePercent} from "../variants.ts";
test("default button stays compatible; variants are additive",()=>{assert.equal(buttonClasses(),"k-button");assert.equal(buttonClasses("primary","lg","custom"),"k-button k-button--primary k-button--lg custom")});
test("progress safely clamps invalid and out-of-range values",()=>{assert.equal(safePercent(50,200),25);assert.equal(safePercent(-1),0);assert.equal(safePercent(120),100);assert.equal(safePercent(Infinity),0);assert.equal(safePercent(10,0),0)});
