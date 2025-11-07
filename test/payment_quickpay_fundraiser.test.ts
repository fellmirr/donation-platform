import {
  dbBeginTransaction,
  dbClient,
  dbRollbackTransaction,
  insertFundraiser,
  getFundraiserSeqById,
} from "src";
import { afterEach, beforeEach, expect, test } from "vitest";

const client = dbClient();

beforeEach(async () => {
  await dbBeginTransaction(await client);
});

afterEach(async () => {
  await dbRollbackTransaction(await client);
});

test("UUID to sequential ID conversion works correctly", async () => {
  const db = await client;

  const fundraiser1 = await insertFundraiser(db, {
    email: "fundraiser1@example.com",
    title: "First Fundraiser",
    has_match: false,
    match_currency: null,
  });

  const fundraiser2 = await insertFundraiser(db, {
    email: "fundraiser2@example.com",
    title: "Second Fundraiser",
    has_match: false,
    match_currency: null,
  });

  const fundraiser3 = await insertFundraiser(db, {
    email: "fundraiser3@example.com",
    title: "Third Fundraiser",
    has_match: false,
    match_currency: null,
  });

  const seq1 = await getFundraiserSeqById(db, fundraiser1.id);
  const seq2 = await getFundraiserSeqById(db, fundraiser2.id);
  const seq3 = await getFundraiserSeqById(db, fundraiser3.id);

  expect(Number(seq1)).toBeGreaterThanOrEqual(1);
  expect(Number(seq1)).toBeLessThanOrEqual(3);
  expect(Number(seq2)).toBeGreaterThanOrEqual(1);
  expect(Number(seq2)).toBeLessThanOrEqual(3);
  expect(Number(seq3)).toBeGreaterThanOrEqual(1);
  expect(Number(seq3)).toBeLessThanOrEqual(3);

  const seqs = [Number(seq1), Number(seq2), Number(seq3)];
  const uniqueSeqs = new Set(seqs);
  expect(uniqueSeqs.size).toBe(3);

  expect(seqs.reduce((a, b) => a + b, 0)).toBe(6);
});

test("getFundraiserSeqById returns null for non-existent fundraiser", async () => {
  const db = await client;

  const nonExistentId = "00000000-0000-0000-0000-000000000000";
  const seq = await getFundraiserSeqById(db, nonExistentId);

  expect(seq).toBeNull();
});

test("Sequential IDs are consistent across multiple queries", async () => {
  const db = await client;

  const fundraiser = await insertFundraiser(db, {
    email: "test@example.com",
    title: "Test Fundraiser",
    has_match: false,
    match_currency: null,
  });

  const seq1 = await getFundraiserSeqById(db, fundraiser.id);
  const seq2 = await getFundraiserSeqById(db, fundraiser.id);
  const seq3 = await getFundraiserSeqById(db, fundraiser.id);

  expect(seq1).toBe(seq2);
  expect(seq2).toBe(seq3);
});