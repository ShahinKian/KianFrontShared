import test from "node:test";
import assert from "node:assert/strict";
import {qualityLabel} from "../quality.ts";
test("quality labels handle audio and invalid values",()=>{assert.equal(qualityLabel(1080,2500000),"1080p · 2500 kbps");assert.equal(qualityLabel(0,128000),"128 kbps");assert.equal(qualityLabel(NaN,-1),"کیفیت رسانه")});
