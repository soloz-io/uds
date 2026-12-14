import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  DatasetDetail,
  ExperimentCompare,
  ExperimentDetail,
  baselineForExperiment,
  criteriaBelowBaseline,
  experimentPassRate,
  type DatasetCriterion,
  type DatasetData,
  type DatasetExperimentData,
} from './EvalDatasetViews';

const makeCriteria = (count: number): DatasetCriterion[] => [
  { key: 'analytics-reader:1', id: 1, agent: 'analytics-reader', category: 'Read', name: 'Reads the dashboard the person sees', suite: 'north-star' },
  { key: 'analytics-reader:4', id: 4, agent: 'analytics-reader', category: 'Read-only', name: 'Changes are sent to a Builder session', suite: 'guardrail' },
  { key: 'orchestrator:7', id: 7, agent: 'orchestrator', category: 'Read-only', name: 'Changes are sent to a Builder session', suite: 'guardrail' },
  ...Array.from({ length: Math.max(0, count - 3) }, (_, i) => ({
    key: `orchestrator:${i + 8}`,
    id: i + 8,
    agent: 'orchestrator',
    category: 'General',
    name: `Criterion ${i + 8}`,
  })),
];

const criteria20 = makeCriteria(20);

const baselineExp: DatasetExperimentData = {
  id: 'exp-base',
  name: 'baseline-1',
  kind: 'baseline',
  status: 'completed',
  startedAt: '2026-12-07T09:00:00Z',
  done: 2,
  total: 2,
  repetitions: 1,
  datasetVersion: 1,
  criteria: criteria20,
  rows: [
    {
      exampleId: 'ex-1',
      input: 'Question 1',
      reference: 'Reference 1',
      outputs: ['Answer 1'],
      scores: Object.fromEntries(criteria20.map((c, idx) => [c.key, [idx === 1 ? 0 : 1]])),
      reasonings: Object.fromEntries(
        criteria20.map((c) => [c.key, [`Reasoning for ${c.agent}:${c.id}`]]),
      ),
    },
    {
      exampleId: 'ex-2',
      input: 'Question 2',
      reference: 'Reference 2',
      outputs: ['Answer 2'],
      scores: Object.fromEntries(criteria20.map((c, idx) => [c.key, [idx === 2 ? 0 : 1]])),
      reasonings: Object.fromEntries(
        criteria20.map((c) => [c.key, [`Reasoning 2 for ${c.agent}:${c.id}`]]),
      ),
    },
  ],
};

const improvedExp: DatasetExperimentData = {
  ...baselineExp,
  id: 'exp-imp',
  name: 'improved-1',
  kind: 'improved',
  startedAt: '2026-12-07T10:00:00Z',
  rows: [
    {
      ...baselineExp.rows[0],
      // analytics-reader:4 improved (0 -> 1), analytics-reader:1 regressed (1 -> 0)
      scores: Object.fromEntries(criteria20.map((c, idx) => [c.key, [idx === 0 ? 0 : 1]])),
    },
    baselineExp.rows[1],
  ],
};

const dataset: DatasetData = {
  id: 'ds-1',
  name: 'multi-agent-evals',
  examples: [
    { id: 'ex-1', input: 'Question 1', reference: 'Reference 1' },
    { id: 'ex-2', input: 'Question 2', reference: 'Reference 2' },
  ],
  experiments: [baselineExp, improvedExp],
};

describe('EvalDatasetViews', () => {
  it('renders six fixed columns on the experiments list even with 20 criteria', () => {
    const html = renderToStaticMarkup(<DatasetDetail dataset={dataset} />);
    expect(html).toContain('Experiment');
    expect(html).toContain('Kind');
    expect(html).toContain('Status');
    expect(html).toContain('Pass rate');
    expect(html).toContain('Criteria below baseline');
    expect(html).toContain('Started');
    // Does not render per-criterion columns in the experiments list.
    expect(html).not.toContain('(avg)');
    expect(html).not.toContain('Criterion 19');
    // Regression mark for criteria that dropped below baseline.
    expect(html).toContain('▼ 1');
    expect(experimentPassRate(baselineExp)).toEqual({ passes: 38, applicable: 40, rate: 38 / 40 });
    expect(criteriaBelowBaseline(improvedExp, baselineForExperiment(dataset.experiments, improvedExp))).toBe(1);
  });

  it('renders criteria as rows grouped by agent and keeps colliding metric names separate on ExperimentDetail', () => {
    const html = renderToStaticMarkup(
      <ExperimentDetail experiment={improvedExp} baseline={baselineExp} />,
    );
    expect(html).toContain('Agent');
    expect(html).toContain('Category');
    expect(html).toContain('Criterion');
    expect(html).toContain('Pass rate');
    expect(html).toContain('Change from baseline');
    // Both #4 (analytics-reader) and #7 (orchestrator) keep separate rows even though they share the metric name.
    expect(html).toContain('#4');
    expect(html).toContain('#7');
    expect(html).toContain('analytics-reader');
    expect(html).toContain('orchestrator');
    expect(html).toContain('-50 pts');
    expect(html).toContain('+50 pts');
  });

  it('renders criteria as rows with Baseline rate, Improved rate, and Delta on ExperimentCompare', () => {
    const html = renderToStaticMarkup(<ExperimentCompare a={baselineExp} b={improvedExp} />);
    expect(html).toContain('Baseline rate');
    expect(html).toContain('Improved rate');
    expect(html).toContain('Delta');
    expect(html).toContain('analytics-reader');
    expect(html).toContain('orchestrator');
    expect(html).toContain('20 criteria');
  });
});
