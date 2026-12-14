import { describe, expect, it } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TaskQueue } from './TaskQueue';
import type { TaskItem } from './interfaces';

const TASKS: TaskItem[] = [
  { id: 'run-1', command: 'Grading the session', title: 'Grading the session', status: 'running' },
];

describe('TaskQueue click callbacks', () => {
  it('renders a clickable header button and independent collapse toggle when onQueueClick is provided', () => {
    const html = renderToStaticMarkup(
      <TaskQueue tasks={TASKS} onQueueClick={() => {}} />,
    );

    expect(html).toContain('1 task running');
    expect(html).toContain('aria-label="Toggle task queue"');
    expect(html).toContain('role="button"');
    expect(html).not.toContain('select-all');
  });

  it('keeps the task row clickable and drops select-all when onTaskClick is provided', () => {
    const html = renderToStaticMarkup(
      <TaskQueue tasks={TASKS} onTaskClick={() => {}} />,
    );

    expect(html).toContain('role="button"');
    expect(html).toContain('tabindex="0"');
    expect(html).not.toContain('select-all');
  });

  it('keeps text selectable and omits button role when neither click handler is provided', () => {
    const html = renderToStaticMarkup(
      <TaskQueue tasks={TASKS} />,
    );

    expect(html).toContain('select-all');
    expect(html).not.toContain('aria-label="Toggle task queue"');
  });
});
