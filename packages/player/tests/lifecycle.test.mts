import test from "node:test";
import assert from "node:assert/strict";
import {attachmentOwners} from "../ownership.ts";
test("stale cleanup cannot release a newer attachment",()=>{const owners=attachmentOwners<object>(),element={},other={};const old=owners.claim(element),current=owners.claim(element),independent=owners.claim(other);assert.equal(old(),false);assert.equal(current(),true);assert.equal(current(),false);assert.equal(independent(),true)});
