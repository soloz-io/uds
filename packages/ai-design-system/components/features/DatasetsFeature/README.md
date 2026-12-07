# DatasetsFeature

The pack's behavior datasets: the list, and one dataset with its examples (input, reference output), Run baseline (production instructions) and Run improved (the improver's build), each run per example with a column per evaluator, and baseline vs improved side by side with Approve result.

## Props

See `useDatasetsFeature.d.ts` (`DatasetsFeatureProps`).

## Usage

```tsx
<DatasetsFeature
  datasets={datasets}
  dataset={openDataset}
  onOpenDataset={(id) => navigate(`/apps/app-1/improvement/datasets/${id}`)}
  onBack={() => navigate('/apps/app-1/improvement/datasets')}
  onRunBaseline={(id) => run(id, 'baseline')}
  onRunImproved={(id) => run(id, 'improved')}
  onApprove={approve}
/>
```
